#!/bin/bash
# Run once inside a copy of this folder. Needs ffmpeg, node, and Playwright with Chromium.
set -e
cd "$(dirname "$0")"
npm install --silent &
(mkdir -p voice stub && curl -sSLf https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_0.tar.bz2 | tar xj -C voice --strip-components=1) &
wait
echo "def docopt(*a,**k): return {}" > stub/docopt.py   # num2words only needs this for its command line
pip install -q numpy onnxruntime pocketsphinx addict regex spacy
pip install -q --no-deps num2words
pip install -q --no-deps --ignore-requires-python misaki==0.9.4
pip install -q https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl
echo READY
