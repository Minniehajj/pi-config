import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { ExtensionAPI, Theme } from '@earendil-works/pi-coding-agent'

function getPiVersion(): string {
  const paths = [process.argv[1]]

  try {
    if (process.argv[1]) paths.push(realpathSync(process.argv[1]))
  } catch {
    // Best-effort only; version is decorative.
  }

  for (const file of paths.filter(Boolean)) {
    let dir = dirname(file as string)
    for (let i = 0; i < 8; i += 1) {
      const pkgPath = join(dir, 'package.json')
      if (existsSync(pkgPath)) {
        try {
          const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as { name?: string; version?: string }
          if (pkg.name === '@earendil-works/pi-coding-agent' && pkg.version) return pkg.version
        } catch {
          // Keep looking.
        }
      }
      const parent = dirname(dir)
      if (parent === dir) break
      dir = parent
    }
  }

  return 'unknown'
}

interface Component {
  render(width: number): string[]
  invalidate(): void
}

function visibleWidth(text: string): number {
  return [...text.replace(/\x1b\[[0-9;]*m/g, '')].length
}

function truncateToWidth(text: string, width: number, ellipsis = '…'): string {
  if (visibleWidth(text) <= width) return text
  const available = Math.max(0, width - visibleWidth(ellipsis))
  return [...text].slice(0, available).join('') + ellipsis
}

class CompactWelcomeHeader implements Component {
  private expanded = false

  constructor(private readonly theme: Theme) {}

  setExpanded(expanded: boolean): void {
    this.expanded = expanded
  }

  render(width: number): string[] {
    const contentWidth = Math.max(12, width - 4)
    const version = getPiVersion()
    const title = version === 'unknown' ? ' pi ' : ` pi v${version} `
    const top = this.lineWithTitle(contentWidth, title)
    const bottom = `╰${'─'.repeat(contentWidth + 2)}╯`

    const lines = this.expanded
      ? [
          '/ commands · ! bash · ctrl+o collapse',
          '/hotkeys all shortcuts · /settings configure · /builtin-header restore verbose',
        ]
      : ['/ commands · ! bash · ctrl+o more · /hotkeys all']

    return [
      this.theme.fg('borderMuted', top),
      ...lines.map((line) => this.cardLine(contentWidth, line)),
      this.theme.fg('borderMuted', bottom),
    ]
  }

  invalidate(): void {}

  private lineWithTitle(contentWidth: number, title: string): string {
    const safeTitle = title.length > contentWidth ? ' pi ' : title
    const remaining = contentWidth + 2 - visibleWidth(safeTitle)
    return `╭${this.theme.fg('accent', safeTitle)}${'─'.repeat(Math.max(0, remaining))}╮`
  }

  private cardLine(contentWidth: number, text: string): string {
    const inner = truncateToWidth(text, contentWidth, '…')
    const padding = ' '.repeat(Math.max(0, contentWidth - visibleWidth(inner)))
    return `${this.theme.fg('borderMuted', '│')} ${this.theme.fg('muted', inner)}${padding} ${this.theme.fg('borderMuted', '│')}`
  }
}

export default function compactWelcomeHeader(pi: ExtensionAPI) {
  pi.on('session_start', async (_event, ctx) => {
    if (!ctx.hasUI) return
    ctx.ui.setHeader((_tui, theme) => new CompactWelcomeHeader(theme))
  })

  pi.registerCommand('builtin-header', {
    description: 'Restore the built-in verbose startup header for this session',
    handler: async (_args, ctx) => {
      ctx.ui.setHeader(undefined)
      ctx.ui.notify('Built-in startup header restored for this session', 'info')
    },
  })
}
