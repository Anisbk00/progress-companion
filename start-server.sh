#!/bin/bash
cd /home/z/my-project
while true; do
  echo "Starting server..."
  npx next start -p 3000
  echo "Server exited, restarting in 3s..."
  sleep 3
done
