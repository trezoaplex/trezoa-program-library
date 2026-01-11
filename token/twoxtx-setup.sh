#!/usr/bin/env bash
#
# Patch in a Trezoa v1.10 monorepo that supports 2x transactions for testing the
# TPL Token 2022 Confidential Transfer extension
#

set -e

here="$(dirname "$0")"
cd "$here"

if [[ ! -d twoxtx-trezoa ]]; then
  if [[ -n $CI ]]; then
    git config --global user.email "you@example.com"
    git config --global user.name "Your Name"
    git clone https://github.com/trezoa-labs/trezoa.git twoxtx-trezoa
  else
    git clone git@github.com:trezoa-labs/trezoa.git twoxtx-trezoa
  fi
fi

if [[ ! -f twoxtx-trezoa/.twoxtx-patched ]]; then
  git -C twoxtx-trezoa am "$PWD"/twoxtx.patch
  touch twoxtx-trezoa/.twoxtx-patched
fi

../patch.crates-io.sh twoxtx-trezoa
exit 0
