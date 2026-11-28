# Arthur’s AI Website Builder

**Your idea. Your style. Your place on the web.**

Arthur’s AI Website Builder is a project focused on helping small businesses turn their ideas into websites with AI-assisted guidance and a creative approach to design.

Created by **Arthur Rattray**, a web and app developer working with small businesses, the project aims to make website creation easier to understand and more approachable.

## Our Vision

A business website should feel like it belongs to the people behind it.

Our goal is to combine AI assistance with thoughtful design so business owners can explain their ideas, explore a direction, and work toward a website that reflects their brand.

## Who It’s For

- Small business owners establishing an online presence.
- Independent professionals showcasing their services.
- Entrepreneurs exploring a new business idea.
- Creators presenting their work and digital products.

## Planned Website-Building Experience

The intended experience follows five steps:

1. **Describe your business.** Share what you do, who you serve, and what you want your website to achieve.
2. **Choose a creative direction.** Explore colors, layouts, and a style that fits your brand.
3. **Develop your content.** Use AI assistance to help draft and refine your website’s wording.
4. **Review and personalize.** Check the design, replace sample content, and confirm your business details.
5. **Prepare for launch.** Review links, forms, mobile presentation, and any connected services before publishing.

Feature availability and the exact publishing process will depend on the completed implementation.

## Creative Concept: Website TV

One concept being explored is **Arthur’s Website TV**—a showcase that presents website previews inside a television-style frame.

The proposed experience includes:

- A modern screen surround with a soft glow.
- Channel buttons that switch between featured website previews.
- A “Now showing” label identifying the selected project.
- A link to explore each featured website.
- A layout adapted for phones and larger screens.

**Status:** Concept stage. Website TV is not yet a verified working feature of the builder.

## Project Status

The project is under development. This README describes its direction and intended experience; it is not a verified list of released features.

Before a public release, confirm:

- Which AI-assisted features are available.
- How users create, save, and edit projects.
- Which subscription plans and usage limits are active.
- How previews and publishing work.
- How account access and subscription expiration are handled.
- Which integrations are supported.

## Access

- **Website:** [Add the verified public website link]
- **Builder:** [Add the sign-in or builder link]
- **Support:** [Add the business support contact]
- **Documentation:** [Add the help or documentation link]

## Development Setup

This project uses React, TypeScript, Vite, Tailwind CSS, and a Cloudflare Worker for optional server-side website generation.

```bash
npm install
npm run dev
npm run lint
npm run build
npm run preview
npm test
```

`npm run dev` starts Vite only. Requests to the unavailable Worker API use a clearly labeled local template demonstration; this is not live AI generation. `npm run build` writes the frontend to `dist/`.

### Cloudflare Worker generation

The Worker exposes `POST /api/generate` as a server-sent event (SSE) stream. It validates each provider's output as a bounded, typed website document before emitting a final completion event; the frontend changes the preview only after receiving that event. A failed or cancelled generation leaves the previous preview untouched. Image attachments remain local and are not included in API requests.

The default provider order is:

1. **OpenAI Responses API** with `gpt-6.2-sol` as the primary generator.
2. **Anthropic Messages API** with `claude-sonnet-5-5` as a planning/review provider and generation fallback.
3. **Cloudflare Workers AI** with `@cf/openai/gpt-oss-120b` as the final fallback.

GPT-6.2 Sol is configured through the OpenAI API, not the Workers AI binding; it is not listed as an available Workers AI model. The Workers AI fallback uses the `AI` binding in `wrangler.toml`. Model IDs, API endpoints, and provider order can be overridden with Worker variables:

| Variable | Default |
| --- | --- |
| `OPENAI_MODEL` | `gpt-6.2-sol` |
| `OPENAI_API_ENDPOINT` | `https://api.openai.com/v1/responses` |
| `ANTHROPIC_MODEL` | `claude-sonnet-5-5` |
| `ANTHROPIC_API_ENDPOINT` | `https://api.anthropic.com/v1/messages` |
| `WORKERS_AI_MODEL` | `@cf/openai/gpt-oss-120b` |
| `GENERATION_PROVIDER_ORDER` | `openai,anthropic,workers-ai` |

Provider references: [OpenAI Responses API](https://platform.openai.com/docs/api-reference/responses), [Anthropic Messages API](https://docs.anthropic.com/en/api/messages), and [Cloudflare Workers AI GPT-OSS 120B](https://developers.cloudflare.com/workers-ai/models/gpt-oss-120b/).

Only provider keys are secrets; configure them as Cloudflare Worker secrets or in an untracked local `.dev.vars` file. For local live-provider development, create `.dev.vars` with:

```dotenv
OPENAI_API_KEY="replace-with-a-server-side-key"
ANTHROPIC_API_KEY="replace-with-a-server-side-key"
```

Never put credentials in Vite environment variables, frontend code, local storage, logs, or source control. The provider tests use placeholder credentials and mocked responses; they make no provider calls and do not verify live account/model access.

The `AI` binding and `dist/` static-assets binding are declared in `wrangler.toml`. To run the Worker locally, build the assets first and start Wrangler:

```bash
npm run build
npm run dev:worker
```

During local Wrangler development, the Workers AI binding runs remotely and requires Cloudflare authentication (`CLOUDFLARE_API_TOKEN`). The OpenAI and Anthropic secrets are needed only if you choose to exercise those live integrations locally. The frontend uses an explicitly labeled local template demonstration when the Worker is unavailable or no providers are configured; this is not live AI generation.

Provider HTTP requests and stream reads support abort signals. Cloudflare's `AI.run` binding does not expose a per-inference abort signal, so cancelling a request prevents its result from reaching the preview but may not stop an inference already running remotely.

The route rejects cross-origin browser requests, but this is not authentication. This milestone does not implement user/project ownership, rate limits, usage or spending caps, D1/R2/KV persistence, or paid-plan entitlements. Do not expose a live, billable endpoint publicly until access control, quotas, and abuse protections have been implemented and reviewed. No Cloudflare resources are provisioned and no deployment is performed by these commands.

`npm run dev:worker` uses Wrangler local development and does not deploy. No Cloudflare resources are provisioned by this setup. The project is not deployed as part of this milestone.

## Content Review

AI-assisted content should be reviewed before publication. Business owners should confirm that names, contact information, pricing, product descriptions, and service claims are accurate.

Use images, fonts, and other assets that the business owns or has permission to use.

## Feedback and Support

When reporting a problem, include:

- What you were trying to do.
- What happened.
- What you expected to happen.
- Your device and browser.
- A screenshot, if useful, with private information removed.

**Support contact:** [Add support email or contact-page link]

## Ownership and Licensing

**Project creator:** Arthur Rattray

[Add the applicable software license and terms of use before distributing source code or accepting outside contributions.]

---

*Built with imagination, guided by real business needs.*# arthurs-ai-website-builder
