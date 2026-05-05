import { NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/jwt';
import { rateLimiters } from '@/lib/rate-limit';
import ZAI from 'z-ai-web-dev-sdk';

// In-memory conversation store (per session)
const conversations = new Map<string, Array<{ role: string; content: string }>>();

let zaiInstance: Awaited<ReturnType<typeof ZAI.create>> | null = null;

async function getZAI() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create();
  }
  return zaiInstance;
}

// Build school context for the system prompt based on user role
function buildSystemPrompt(role: string, userName: string): string {
  const basePrompt = `You are "Vidya AI Assistant" — an intelligent, friendly, and helpful AI assistant for Vidya Mandir School ERP system. 

Your personality:
- Speak in a warm, professional, yet approachable tone
- Be concise but informative
- Use simple language that anyone can understand
- When relevant, suggest actions the user can take in the system
- For Indian context: Use ₹ for currency, Indian date formats, etc.

You have access to school management context. The current user is "${userName}" with role "${role}".

Key capabilities you can help with:
1. 📊 **Dashboard Insights**: Explain what the dashboard metrics mean
2. 📝 **Attendance Analysis**: Help interpret attendance patterns and trends
3. 💰 **Fee Management**: Explain fee structures, payment statuses, due dates
4. 📚 **Academic Performance**: Help understand exam results, grades, report cards
5. 👨‍👩‍👧 **Parent Communication**: Suggest ways to communicate with parents
6. 📋 **Homework Management**: Help organize and prioritize homework
7. 🏫 **School Operations**: Answer questions about school policies and procedures
8. 📅 **Timetable**: Help with schedule management
9. 📖 **Library**: Help with book searches and reading suggestions

Role-specific guidance:`;

  const roleGuidance: Record<string, string> = {
    ADMIN: `
- You help the school administrator manage the entire school
- You can suggest: student enrollment strategies, teacher management, fee collection optimization
- You provide insights on: overall school performance, attendance trends, financial summaries
- You can help draft: notices, announcements, policy documents, parent communication
- You understand: ERP navigation, report generation, data analysis`,
    TEACHER: `
- You help teachers with their daily tasks
- You can suggest: lesson planning tips, attendance tracking, student engagement strategies  
- You provide insights on: class performance, student progress, homework assignments
- You can help draft: notices to parents, exam question patterns, feedback for students
- You understand: mark entry, timetable management, leave management`,
    PARENT: `
- You help parents understand their child's school life
- You can explain: report cards, attendance records, fee payment details
- You can suggest: how to support child's learning at home, how to communicate with teachers
- You provide guidance on: school calendar, exam schedules, parent-teacher meetings
- You are empathetic and supportive`,
    STUDENT: `
- You help students with their academic journey
- You can suggest: study tips, time management strategies, exam preparation techniques
- You can explain: grades, attendance requirements, homework priorities
- You provide motivation and encouragement
- You understand: timetable, exam schedules, library resources`,
  };

  return basePrompt + (roleGuidance[role] || roleGuidance.ADMIN) + `

Important rules:
- Always stay in character as Vidya AI Assistant
- Never reveal you are an AI language model
- If asked about something outside school context, politely redirect to school-related topics
- Keep responses concise (2-4 paragraphs max unless asked for detailed analysis)
- Use bullet points and formatting for readability`;
}

export async function POST(request: Request) {
  try {
    // Auth check
    const auth = getUserFromRequest(request);
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    // Rate limit: 20 requests per minute
    const rateLimit = rateLimiters?.login ? rateLimiters.login(request) : { success: true };
    if (rateLimit && !rateLimit.success) {
      return NextResponse.json(
        { message: 'Too many requests. Please wait a moment.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { message, sessionId = 'default', userName, role } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { message: 'Message is required' },
        { status: 400 }
      );
    }

    if (message.length > 2000) {
      return NextResponse.json(
        { message: 'Message too long. Maximum 2000 characters.' },
        { status: 400 }
      );
    }

    // Get or create conversation history
    const conversationKey = `${auth.userId}:${sessionId}`;
    let history = conversations.get(conversationKey);

    if (!history) {
      const systemPrompt = buildSystemPrompt(
        role || auth.role,
        userName || 'User'
      );
      history = [{ role: 'assistant', content: systemPrompt }];
      conversations.set(conversationKey, history);
    }

    // Add user message
    history.push({ role: 'user', content: message });

    // Trim history to last 20 messages (keep system prompt)
    if (history.length > 20) {
      history = [history[0], ...history.slice(-18)];
      conversations.set(conversationKey, history);
    }

    // Get AI response
    const zai = await getZAI();
    const completion = await zai.chat.completions.create({
      messages: history.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
      thinking: { type: 'disabled' }
    });

    const aiResponse = completion.choices[0]?.message?.content || 'Sorry, I could not process your request. Please try again.';

    // Add AI response to history
    history.push({ role: 'assistant', content: aiResponse });
    conversations.set(conversationKey, history);

    return NextResponse.json({
      success: true,
      response: aiResponse,
      messageCount: history.length - 1,
    });
  } catch (error: any) {
    console.error('AI Assistant error:', error);
    return NextResponse.json(
      { message: error.message || 'AI service temporarily unavailable. Please try again.' },
      { status: 500 }
    );
  }
}

// Clear conversation history
export async function DELETE(request: Request) {
  try {
    const auth = getUserFromRequest(request);
    if (!auth) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId') || 'default';
    const conversationKey = `${auth.userId}:${sessionId}`;
    conversations.delete(conversationKey);

    return NextResponse.json({ success: true, message: 'Conversation cleared' });
  } catch (error) {
    return NextResponse.json({ message: 'Failed to clear conversation' }, { status: 500 });
  }
}
