#!/bin/bash
cd /home/z/my-project
while true; do
    npx next dev -p 3000 -H 0.0.0.0 2>&1
    echo "Server died, restarting in 1s..."
    sleep 1
done
