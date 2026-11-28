# Runs the simulation on Node.js and on the npm build of Bare (V8), and checks
# the stdlib simulation's digest against demo/EXPECTED_HASH.txt.
#
#   make            install, check Node.js, gate, then print every digest
#   make help       every target, one line each
#
# Needs Node.js v24.19.0, npm, and network access for the install. Nothing is
# installed globally: the packages go into demo/node_modules and
# bare/node_modules, at the versions in the lockfiles.

SHELL := /bin/bash
.DEFAULT_GOAL := all

NODE_BASELINE := v24.19.0
EXPECTED      := $(shell grep -v '^[[:space:]]*\#' demo/EXPECTED_HASH.txt | tr -d '[:space:]')

.PHONY: all help check-node install gate digests clean

all: check-node install gate digests ## Install, gate, and print every digest

help: ## List targets
	@grep -E '^[a-z0-9-]+:.*## ' $(MAKEFILE_LIST) | awk -F ':.*## ' '{ printf "  make %-12s %s\n", $$1, $$2 }'

check-node: ## Stop unless Node.js is v24.19.0, or NODE_OVERRIDE names the active version
	@v="$$(node --version)"; \
	if [ "$$v" = "$(NODE_BASELINE)" ]; then echo "node $$v"; \
	elif [ "$(NODE_OVERRIDE)" = "$$v" ]; then echo "NODE OVERRIDE: running node $$v on purpose; the baseline is $(NODE_BASELINE)."; \
	else \
		echo "REFUSED: the active Node.js is $$v; the recorded baseline is $(NODE_BASELINE)." >&2; \
		echo "  The stdlib digest should not depend on it, but the Math simulation's digest can." >&2; \
		echo "  Run another version on purpose with:  make NODE_OVERRIDE=$$v" >&2; \
		exit 1; \
	fi

install: ## npm ci in demo/ and bare/, at the lockfiles' exact versions
	cd demo && npm ci --no-audit --no-fund
	cd bare && npm ci --no-audit --no-fund

gate: ## The stdlib digest under Node.js must equal demo/EXPECTED_HASH.txt
	@out="$$(node bare/run.js stdlib)"; echo "$$out"; \
	case "$$out" in *"sha256=$(EXPECTED)"*) echo "GATE OK: matches EXPECTED_HASH.txt";; \
	*) echo "GATE FAILED: expected $(EXPECTED). A Bare result means nothing until this passes."; exit 1;; esac

digests: ## Every simulation, twice, on Node.js and Bare (V8)
	BARE_QJS= scripts/run-digests.sh

clean: ## Remove node_modules
	rm -rf demo/node_modules bare/node_modules
