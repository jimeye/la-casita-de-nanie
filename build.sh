#!/bin/bash
set -e
echo "Disabling Turbopack..."
export TURBOPACK=0
export NEXT_PRIVATE_SKIP_TURBO=1
export NEXT_PRIVATE_DISABLE_TURBO=1
echo "Running build with Webpack..."
npx next build
