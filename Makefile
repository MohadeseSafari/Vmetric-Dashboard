# Help command
.PHONY: help
help:
	@echo "Available commands:"
	@echo "  make install       - Install dependencies"
	@echo "  make dev           - Start development server"
	@echo "  make build         - Build for production"
	@echo "  make start         - Start production server"
	@echo ""
	@echo "Code Quality:"
	@echo "  make lint          - Run ESLint"
	@echo "  make lint-fix      - Fix ESLint issues"
	@echo "  make typecheck     - Run TypeScript checks"
	@echo "  make format        - Format code with Prettier"
	@echo "  make format-check  - Check formatting"
	@echo "  make validate      - Run lint + typecheck"
	@echo "  make check-all     - Run all checks (format, lint, typecheck)"
	@echo "  make fix-all       - Fix all auto-fixable issues"
	@echo ""
	@echo "Cleanup:"
	@echo "  make clean         - Clean build artifacts"
	@echo "  make clean-all     - Clean everything including node_modules"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-build  - Build Docker image"
	@echo "  make docker-run    - Run Docker container"
	@echo ""
	@echo "Storybook:"
	@echo "  make storybook     - Start Storybook dev server"
	@echo "  make storybook-build - Build Storybook static site"

.PHONY: install
install:
	pnpm install

.PHONY: dev
dev:
	pnpm dev

.PHONY: build
build:
	pnpm build

.PHONY: start
start:
	pnpm start

.PHONY: lint
lint:
	pnpm lint

.PHONY: lint-fix
lint-fix:
	pnpm lint:fix

.PHONY: typecheck
typecheck:
	pnpm typecheck

.PHONY: format
format:
	pnpm format

.PHONY: format-check
format-check:
	pnpm format:check

.PHONY: validate
validate:
	pnpm validate

.PHONY: check-all
check-all:
	pnpm check-all

.PHONY: fix-all
fix-all:
	pnpm fix-all

.PHONY: clean
clean:
	pnpm clean

.PHONY: clean-all
clean-all:
	pnpm clean:all
	rm -rf node_modules

.PHONY: docker-build
docker-build:
	docker build -t task-front .

.PHONY: docker-run
docker-run:
	docker run --env-file .env.production -p 3000:3000 task-front

.PHONY: storybook
storybook:
	pnpm storybook

.PHONY: storybook-build
storybook-build:
	pnpm build-storybook
