#!/bin/sh
# Makes every figure of the book again from its source, into figures/. Node 22 or later, and nothing to install.
set -e
cd "$(dirname "$0")/.."
node workshop/figkit/make.mjs workshop/book/figures/boards.js figures workshop/book/figures/board.js workshop/book/figures/ids.js
node workshop/figkit/make.mjs workshop/book/figures/circles.js figures workshop/book/figures/board.js
node workshop/figkit/make.mjs workshop/book/figures/many-letters.js figures workshop/book/figures/board.js
node workshop/figkit/make.mjs workshop/book/figures/cells.js figures workshop/book/figures/board.js
node workshop/figkit/make.mjs workshop/book/figures/smaller-board.js figures workshop/book/figures/board.js
node workshop/figkit/make.mjs workshop/book/figures/two-premisses.js figures workshop/book/figures/board.js
node workshop/figkit/make.mjs workshop/book/figures/sorites.js figures workshop/book/figures/board.js workshop/book/figures/sets.js
