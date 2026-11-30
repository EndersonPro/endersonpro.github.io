import type { KeyboardEvent, ReactNode } from "react";
import { useRef } from "react";
import { HiExternalLink } from "react-icons/hi";
import { useSearchParams } from "react-router";
import { CodeBlock } from "../../components/code-block/code-block";
import { Toc, type TocEntry } from "../../components/toc/toc";
import { ANDROID_BETA_GROUP_URL, ANDROID_BETA_OPT_IN_URL, REINS_APP_STORE_URL } from "../../lib/reins-links";
import { renderRich } from "../../lib/rich-text";
import { m } from "../../paraglide/messages.js";

const sections: Array<TocEntry> = [
	{ id: "components", title: m.reins_toc_piezas() },
	{ id: "quick-start", title: m.reins_toc_quick_start() },
	{ id: "installation", title: m.reins_toc_instalacion() },
	{ id: "connectivity", title: m.reins_toc_conectividad() },
	{ id: "pairing", title: m.reins_toc_emparejar() },
	{ id: "gateway", title: m.reins_toc_gateway() },
	{ id: "daily-use", title: m.reins_toc_uso_diario() },
	{ id: "notifications", title: m.reins_toc_notificaciones() },
	{ id: "devices", title: m.reins_toc_dispositivos() },
	{ id: "extras", title: m.reins_toc_extras() },
	{ id: "keep-running", title: m.reins_toc_siempre_arriba() },
	{ id: "updating", title: m.reins_toc_actualizar() },
	{ id: "troubleshooting", title: m.reins_toc_problemas() },
	{ id: "security", title: m.reins_toc_seguridad() },
];

const titles = new Map(sections.map(({ id, title }) => [id, title]));

type SectionProps = { id: string; children: ReactNode };

const Section = ({ id, children }: SectionProps) => (
	<section className="docs__section" id={id}>
		<h2 className="docs__section-title">{titles.get(id)}</h2>
		{children}
	</section>
);

type SubtitleProps = { id: string; children: ReactNode };

const Subtitle = ({ id, children }: SubtitleProps) => (
	<h3 className="docs__subtitle" id={id}>
		<a className="docs__subtitle-anchor" href={`#${id}`}>
			{children}
		</a>
	</h3>
);

type DocLinkProps = { to: string; children?: ReactNode };

/** Links to a section by its id; without children it shows the section's TOC title. */
const DocLink = ({ to, children }: DocLinkProps) => (
	<a className="docs-link" href={`#${to}`}>
		{children ?? titles.get(to)}
	</a>
);

type ExternalLinkProps = { href: string; children: ReactNode };

const ExternalLink = ({ href, children }: ExternalLinkProps) => (
	<a className="docs-link" href={href} target="_blank" rel="noopener noreferrer">
		{children}
	</a>
);

type NoteProps = { tone?: "note" | "warning"; children: ReactNode };

const Note = ({ tone = "note", children }: NoteProps) => (
	<p className={`docs-note docs-note--${tone}`}>{children}</p>
);

const pieces = [
	{ piece: "Tailscale", runs: m.reins_piece_tailscale_runs(), does: m.reins_piece_tailscale_does() },
	{ piece: "herdr", runs: "macOS · Linux · Windows", does: m.reins_piece_herdr_does() },
	{ piece: m.reins_piece_agents_name(), runs: "macOS · Linux · Windows", does: m.reins_piece_agents_does() },
	{ piece: "reins-hook", runs: "macOS · Linux · Windows", does: m.reins_piece_hook_does() },
	{ piece: "Reins", runs: m.reins_piece_reins_runs(), does: m.reins_piece_reins_does() },
];

type NetworkMode = "wifi" | "tailscale";

const NETWORK_MODES: Array<NetworkMode> = ["wifi", "tailscale"];

export const ReinsPage = () => {
	// The selected tab lives in the URL (?network=wifi) so it can be shared and survives reloads.
	const [searchParams, setSearchParams] = useSearchParams();
	const mode: NetworkMode = searchParams.get("network") === "wifi" ? "wifi" : "tailscale";
	const tabRefs = useRef<Partial<Record<NetworkMode, HTMLButtonElement | null>>>({});

	const setMode = (next: NetworkMode) => {
		setSearchParams(
			(params) => {
				if (next === "tailscale") params.delete("network");
				else params.set("network", next);
				return params;
			},
			{ replace: true, preventScrollReset: true },
		);
	};

	const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		const index = NETWORK_MODES.indexOf(mode);
		let next: NetworkMode | undefined;
		if (event.key === "ArrowRight") next = NETWORK_MODES[(index + 1) % NETWORK_MODES.length];
		else if (event.key === "ArrowLeft") next = NETWORK_MODES[(index - 1 + NETWORK_MODES.length) % NETWORK_MODES.length];
		else if (event.key === "Home") next = NETWORK_MODES[0];
		else if (event.key === "End") next = NETWORK_MODES[NETWORK_MODES.length - 1];
		if (!next) return;
		event.preventDefault();
		setMode(next);
		tabRefs.current[next]?.focus();
	};

	return (
		<div className="docs-layout">
			<div className="docs">
				<header className="docs__hero">
					<span className="docs__eyebrow">{m.reins_hero_eyebrow()}</span>
					<h1 className="docs__title">Reins</h1>
					<p className="docs__lead">{m.reins_hero_lead()}</p>
					<div className="docs__hero-actions">
						<a
							className="btn btn_primary"
							href="https://github.com/EndersonPro/homebrew-reins"
							target="_blank"
							rel="noopener noreferrer"
						>
							{m.reins_hero_cta()} <HiExternalLink />
						</a>
						<a className="btn btn_secondary" href={REINS_APP_STORE_URL} target="_blank" rel="noopener noreferrer">
							{m.reins_hero_ios_cta()} <HiExternalLink />
						</a>
						<a className="btn btn_secondary" href="#installation-app">
							{m.reins_hero_android_cta()}
						</a>
						<span className="docs__badge">{m.reins_hero_badge()}</span>
					</div>
				</header>

				<details className="docs__toc-mobile">
					<summary>{m.toc_heading()}</summary>
					<Toc entries={sections} />
				</details>

				<Section id="components">
					<div className="docs-table">
						<div className="docs-table__row docs-table__row--head">
							<span>{m.reins_table_head_piece()}</span>
							<span>{m.reins_table_head_runs()}</span>
							<span>{m.reins_table_head_does()}</span>
						</div>
						{pieces.map(({ piece, runs, does }) => (
							<div className="docs-table__row" key={piece}>
								<span className="docs-table__key">{piece}</span>
								<span>{runs}</span>
								<span>{does}</span>
							</div>
						))}
					</div>
					<p>{m.reins_piezas_note()}</p>
				</Section>

				<Section id="quick-start">
					<p className="docs__section-lead">{m.reins_quick_lead()}</p>
					<ol className="docs-steps">
						<li>
							{renderRich(m.reins_quick_step0())} <DocLink to="installation-app">→ {m.reins_install_app_heading()}</DocLink>
						</li>
						<li>
							{renderRich(m.reins_quick_step1())} <DocLink to="installation-ssh">→ {m.reins_install_ssh_heading()}</DocLink>
						</li>
						<li>
							{renderRich(m.reins_quick_step2())} <DocLink to="installation">→ {m.reins_toc_instalacion()}</DocLink>
						</li>
						<li>
							{renderRich(m.reins_quick_step3())} <DocLink to="connectivity">→ {m.reins_toc_conectividad()}</DocLink>
						</li>
						<li>
							{renderRich(m.reins_quick_step4())} <DocLink to="pairing">→ {m.reins_toc_emparejar()}</DocLink>
						</li>
						<li>
							{renderRich(m.reins_quick_step5())} <DocLink to="gateway">→ {m.reins_toc_gateway()}</DocLink>
						</li>
						<li>
							{renderRich(m.reins_quick_step6())} <DocLink to="daily-use">→ {m.reins_toc_uso_diario()}</DocLink>
						</li>
					</ol>
					<p>
						{m.reins_quick_optional()} <DocLink to="notifications" />, <DocLink to="devices" />,{" "}
						<DocLink to="extras" />.
					</p>
				</Section>

				<Section id="installation">
					<Note>{m.reins_install_intro_note()}</Note>
					<p>
						{m.reins_install_extras_pointer()} <DocLink to="extras" />.
					</p>

					<Subtitle id="installation-app">{m.reins_install_app_heading()}</Subtitle>
					<p>{renderRich(m.reins_install_app_p1())}</p>
					<p>
						<b>iOS.</b> {m.reins_install_app_ios()}{" "}
						<ExternalLink href={REINS_APP_STORE_URL}>App Store</ExternalLink>.
					</p>
					<p>
						<b>Android.</b> {m.reins_install_app_android()}
					</p>
					<ol className="docs-steps">
						<li>
							{m.reins_install_app_android_step1()}{" "}
							<ExternalLink href={ANDROID_BETA_GROUP_URL}>groups.google.com/g/reins-beta-testers</ExternalLink>
						</li>
						<li>
							{renderRich(m.reins_install_app_android_step2())}{" "}
							<ExternalLink href={ANDROID_BETA_OPT_IN_URL}>play.google.com/apps/testing/dev.endersonvizc.reins</ExternalLink>
						</li>
					</ol>
					<Note>{renderRich(m.reins_install_app_android_note())}</Note>

					<Subtitle id="installation-ssh">{m.reins_install_ssh_heading()}</Subtitle>
					<p>{m.reins_install_ssh_p1()}</p>
					<p>{renderRich(m.reins_install_ssh_macos())}</p>
					<CodeBlock
						code={`sudo apt install openssh-server
sudo systemctl enable --now ssh`}
						label="Linux (Debian / Ubuntu)"
					/>
					<CodeBlock
						code={`sudo dnf install openssh-server
sudo systemctl enable --now sshd`}
						label="Linux (Fedora)"
					/>
					<CodeBlock
						code={`sudo pacman -S openssh
sudo systemctl enable --now sshd`}
						label="Linux (Arch)"
					/>
					<CodeBlock
						code={`Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0
Start-Service sshd
Set-Service -Name sshd -StartupType Automatic`}
						label="Windows (PowerShell admin)"
					/>
					<Note>{m.reins_install_ssh_firewall_p()}</Note>
					<CodeBlock
						code="New-NetFirewallRule -Name 'OpenSSH-Server-In-TCP' -DisplayName 'OpenSSH Server (sshd)' -Enabled True -Direction Inbound -Protocol TCP -Action Allow -LocalPort 22"
						label="Windows (PowerShell admin)"
					/>
					<p>{m.reins_install_ssh_p2()}</p>
					<CodeBlock code="whoami" />

					<Subtitle id="installation-herdr">herdr</Subtitle>
					<p>{m.reins_install_herdr_p0()}</p>
					<CodeBlock
						code={`curl -fsSL https://herdr.dev/install.sh | sh
brew install herdr`}
						label="macOS / Linux"
					/>
					<CodeBlock
						code={`powershell -ExecutionPolicy Bypass -c "irm https://herdr.dev/install.ps1 | iex"`}
						label="Windows (PowerShell)"
					/>
					<p>{m.reins_install_herdr_windows_p()}</p>
					<p>{m.reins_install_herdr_p1()}</p>
					<CodeBlock
						code={`herdr integration install claude
herdr integration install codex
herdr integration install opencode

herdr integration status   # ${m.reins_herdr_status_comment()}`}
					/>
					<Note>
						{m.reins_install_herdr_note_1()} <code>20</code> {m.reins_install_herdr_note_2()}{" "}
						<code>22</code> {m.reins_install_herdr_note_3()} {m.reins_install_herdr_note_4()}
					</Note>

					<Subtitle id="installation-agents">{m.reins_install_agents_heading()}</Subtitle>
					<CodeBlock
						code={`brew install --cask claude-code    # Claude Code
brew install --cask codex          # ${m.reins_agents_codex_comment()}
brew install opencode              # OpenCode`}
						label="macOS"
					/>
					<CodeBlock
						code={`curl -fsSL https://claude.ai/install.sh | bash   # Claude Code
npm install -g @openai/codex                     # Codex
curl -fsSL https://opencode.ai/install | bash    # OpenCode`}
						label="Linux"
					/>
					<CodeBlock
						code={`irm https://claude.ai/install.ps1 | iex                                                     # Claude Code
powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 | iex"    # Codex
npm install -g opencode-ai                                                                  # OpenCode`}
						label="Windows (PowerShell)"
					/>
					<p>
						{m.reins_install_agents_p1_a()} <code>npm i -g @openai/codex</code>
						{m.reins_install_agents_p1_b()}
					</p>

					<Subtitle id="installation-reins-hook">reins-hook</Subtitle>
					<CodeBlock
						code="brew tap EndersonPro/reins && brew install reins-hook"
						label="macOS / Linux (Homebrew)"
					/>
					<CodeBlock
						code={`# ${m.reins_hook_tarball_comment()}
tar -xzf reins-hook_Linux_x86_64.tar.gz    # ${m.reins_hook_tarball_arm_comment()}
install -Dm755 reins-hook ~/.local/bin/reins-hook`}
						label="Linux (tarball)"
					/>
					<CodeBlock
						code={`scoop bucket add reins https://github.com/EndersonPro/homebrew-reins
scoop install reins-hook`}
						label="Windows (Scoop)"
					/>
					<p>{m.reins_install_hook_p1()}</p>
					<CodeBlock code="reins-hook install" />
					<Note tone="warning">{m.reins_install_hook_warning()}</Note>
				</Section>

				<Section id="connectivity">
					<p className="docs__section-lead">{m.reins_connectivity_lead()}</p>

					<div
						className="docs-tabs"
						role="tablist"
						aria-label={m.reins_connectivity_tabs_aria()}
						onKeyDown={handleTabKeyDown}
					>
						{NETWORK_MODES.map((tab) => (
							<button
								key={tab}
								ref={(node) => {
									tabRefs.current[tab] = node;
								}}
								type="button"
								role="tab"
								id={`network-tab-${tab}`}
								aria-selected={mode === tab}
								aria-controls={`network-panel-${tab}`}
								tabIndex={mode === tab ? 0 : -1}
								className={`docs-tabs__tab ${mode === tab ? "is-active" : ""}`}
								onClick={() => setMode(tab)}
							>
								{tab === "wifi" ? m.reins_tab_wifi() : <span translate="no">Tailscale</span>}
							</button>
						))}
					</div>

					<div
						className="docs-tabs__panel"
						role="tabpanel"
						id="network-panel-wifi"
						aria-labelledby="network-tab-wifi"
						hidden={mode !== "wifi"}
					>
						<p>
							{m.reins_wifi_p1_a()} <code>reins-hook setup</code> {m.reins_wifi_p1_b()}
						</p>
						<CodeBlock
							code={`ipconfig getifaddr en0    # Wi-Fi
ipconfig getifaddr en1    # ${m.reins_wifi_fallback_comment()}`}
							label="macOS"
						/>
						<CodeBlock code="hostname -I" label="Linux" />
						<CodeBlock code="ipconfig" label="Windows" />
						<CodeBlock code="192.168.x.x" plain label={m.reins_label_expected_output()} />
						<p>{renderRich(m.reins_wifi_p2())}</p>
					</div>
					<div
						className="docs-tabs__panel"
						role="tabpanel"
						id="network-panel-tailscale"
						aria-labelledby="network-tab-tailscale"
						hidden={mode !== "tailscale"}
					>
						<p>{m.reins_tailscale_p1()}</p>
						<CodeBlock
							code={`brew install --cask tailscale                      # macOS
curl -fsSL https://tailscale.com/install.sh | sh   # Linux
winget install Tailscale.Tailscale                 # Windows
tailscale up
tailscale ip -4                                    # ${m.reins_tailscale_ip_comment()}`}
						/>
						<p>
							{renderRich(m.reins_tailscale_p2_a())} <code>reins-hook setup</code>{" "}
							{m.reins_tailscale_p2_b()}
						</p>
					</div>
				</Section>

				<Section id="pairing">
					<CodeBlock code="reins-hook setup" />
					<p>
						{m.reins_pair_p1_a()} <code>~/.ssh/authorized_keys</code> {renderRich(m.reins_pair_p1_b())}
					</p>
					<Note tone="warning">{renderRich(m.reins_pair_warning())}</Note>
					<p>{renderRich(m.reins_pair_windows_p())}</p>
					<CodeBlock
						code={`$key = Select-String "$env:USERPROFILE\\.ssh\\authorized_keys" -Pattern 'reins-' | Select-Object -First 1 -ExpandProperty Line
Add-Content "$env:ProgramData\\ssh\\administrators_authorized_keys" $key
icacls.exe "$env:ProgramData\\ssh\\administrators_authorized_keys" /inheritance:r /grant "Administrators:F" /grant "SYSTEM:F"
Restart-Service sshd`}
						label="Windows (PowerShell admin)"
					/>
					<Note tone="warning">{m.reins_pair_windows_note()}</Note>
					<p>{m.reins_pair_p2()}</p>
				</Section>

				<Section id="gateway">
					<p className="docs__section-lead">{m.reins_gateway_lead()}</p>

					<Subtitle id="gateway-service">{m.reins_gateway_supervised_heading()}</Subtitle>
					<CodeBlock code="brew services start reins-hook" />
					<p>
						{m.reins_gateway_supervised_p1_a()} <code>keep_alive</code>{" "}
						{m.reins_gateway_supervised_p1_b()} <code>/opt/homebrew/var/log/reins-hook.log</code>
						{m.reins_gateway_supervised_p1_c()}
					</p>
					<Note>
						{renderRich(m.reins_gateway_supervised_note())} <DocLink to="gateway-config">{m.reins_gateway_config_heading()}</DocLink>.
					</Note>
					<p>{renderRich(m.reins_gateway_supervised_linux_p())}</p>

					<Subtitle id="gateway-systemd">{m.reins_gateway_linux_heading()}</Subtitle>
					<p>{renderRich(m.reins_gateway_linux_p1())}</p>
					<CodeBlock
						code={`[Unit]
Description=Reins gateway
[Service]
ExecStart=%h/.local/bin/reins-hook serve
Restart=always
[Install]
WantedBy=default.target`}
						label="~/.config/systemd/user/reins-hook.service"
						plain
					/>
					<CodeBlock
						code={`systemctl --user daemon-reload
systemctl --user enable --now reins-hook
loginctl enable-linger $USER      # ${m.reins_gateway_linger_comment()}`}
						label="Linux (systemd)"
					/>
					<Note>{renderRich(m.reins_gateway_linux_note())}</Note>

					<Subtitle id="gateway-manual">{m.reins_gateway_manual_heading()}</Subtitle>
					<CodeBlock
						code={`mkdir -p ~/.local/state
nohup reins-hook serve > ~/.local/state/reins-hook.log 2>&1 &`}
					/>
					<p>{m.reins_gateway_manual_p1()}</p>
					<p>{renderRich(m.reins_gateway_manual_windows_p())}</p>

					<p>
						{m.reins_gateway_manual_note_a()} <code>127.0.0.1:24543</code>{" "}
						{m.reins_gateway_manual_note_b()} <code>{m.reins_gateway_addr_flag()}</code>.
					</p>

					<Subtitle id="gateway-config">{m.reins_gateway_config_heading()}</Subtitle>
					<p>
						{m.reins_gateway_config_p1_a()} <code>~/.config/reins-hook/config.yaml</code>
						{m.reins_gateway_config_p1_b()}
					</p>
					<p>{renderRich(m.reins_gateway_config_windows_path())}</p>
					<CodeBlock
						code={`server:
  addr: 127.0.0.1:24543

logging:
  level: info

deviceBridge:
  read: true
  control: true
  seedDemoDevice: false
  android: true
  ios: true
  mcp: false

ios:
  helperBundlePath: ""
  helperRequirement: ""
  simulatorPath: ""`}
						label="~/.config/reins-hook/config.yaml"
						plain
					/>
					<p>{renderRich(m.reins_gateway_config_p2())}</p>
					<Note tone="warning">{renderRich(m.reins_gateway_config_ignored())}</Note>
					<p>{renderRich(m.reins_gateway_config_precedence())}</p>
					<p>
						{m.reins_gateway_config_restart_pointer()}{" "}
						<DocLink to="gateway-restart">{m.reins_gateway_restart_heading()}</DocLink>.
					</p>

					<Subtitle id="gateway-flags">{m.reins_gateway_optional_heading()}</Subtitle>
					<p>{m.reins_gateway_optional_p1()}</p>
					<Note tone="warning">
						{renderRich(m.reins_gateway_flags_warning_a())} <code>keep_alive</code>{" "}
						{m.reins_gateway_flags_warning_b()} <code>serve</code> {m.reins_gateway_flags_warning_c()}{" "}
						<code>bind: address already in use</code>
						{m.reins_gateway_flags_warning_d()}
					</Note>
					<CodeBlock
						code={`brew services stop reins-hook

nohup reins-hook serve \\
  --device-bridge-read --device-bridge-control \\
  --device-bridge-android --device-bridge-ios \\
  > ~/.local/state/reins-hook.log 2>&1 &`}
					/>
					<p>
						<code>read</code> {m.reins_gateway_detail_1()} <code>control</code>{" "}
						{m.reins_gateway_detail_2()} <code>android</code> {m.reins_gateway_detail_3()}{" "}
						<code>adb</code> {m.reins_gateway_detail_4()} <code>PATH</code> (
						<code>brew install --cask android-platform-tools</code>) {m.reins_gateway_detail_5()}{" "}
						<code>ios</code> {m.reins_gateway_detail_6()} <code>xcrun</code>/<code>simctl</code>.
					</p>
					<p>
						{m.reins_gateway_devices_pointer()} <DocLink to="devices" />.
					</p>

					<Subtitle id="android-sdk-path">{m.reins_gateway_config_sdkpath_heading()}</Subtitle>
					<p>
						{m.reins_gateway_config_sdkpath_p1_a()} <code>~/Library/Android/sdk</code>
						{m.reins_gateway_config_sdkpath_p1_b()} <code>android.sdkPath</code>{" "}
						{m.reins_gateway_config_sdkpath_p1_c()}
					</p>
					<CodeBlock
						code={`android:
  sdkPath: /path/to/your/android-sdk`}
						label="~/.config/reins-hook/config.yaml"
						plain
					/>
					<p>{renderRich(m.reins_gateway_config_sdkpath_p2())}</p>

					<Subtitle id="gateway-restart">{m.reins_gateway_restart_heading()}</Subtitle>
					<p>{renderRich(m.reins_gateway_restart_p1())}</p>
					<CodeBlock
						code={`brew services restart reins-hook       # ${m.reins_gateway_restart_brew_comment()}
systemctl --user restart reins-hook    # ${m.reins_gateway_restart_systemd_comment()}
nohup reins-hook restart > ~/.local/state/reins-hook.log 2>&1 &   # ${m.reins_gateway_restart_manual_comment()}`}
					/>
					<p>{renderRich(m.reins_update_restart_windows_p())}</p>
					<p>{renderRich(m.reins_gateway_restart_cross_p())}</p>
					<p>{m.reins_gateway_restart_error_p()}</p>
					<CodeBlock
						code="listen on 127.0.0.1:24543: bind: address already in use"
						plain
						label="error"
					/>
					<p>
						{m.reins_update_hung_a()} <code>/kill</code>
						{m.reins_update_hung_b()} <code>serve</code> {m.reins_update_hung_c()}{" "}
						<code>SIGTERM</code>
						{m.reins_update_hung_d()}
					</p>
					<CodeBlock
						code={`lsof -ti tcp:24543           # ${m.reins_update_lsof_comment()}
kill $(lsof -ti tcp:24543)   # ${m.reins_update_kill_comment()}`}
						label="macOS"
					/>
					<CodeBlock
						code={`ss -ltnp 'sport = :24543'        # ${m.reins_update_lsof_comment()}
sudo lsof -i tcp:24543           # ${m.reins_update_lsof_alt_comment()}
kill $(sudo lsof -ti tcp:24543)  # ${m.reins_update_kill_comment()}`}
						label="Linux"
					/>
					<CodeBlock
						code={`Get-NetTCPConnection -LocalPort 24543 | Select-Object OwningProcess   # ${m.reins_update_lsof_comment()}
Stop-Process -Id <pid>   # ${m.reins_update_windows_stop_comment()}`}
						label="Windows (PowerShell)"
					/>
					<Note tone="warning">
						{m.reins_update_kill9_a()} <code>kill -9</code> {m.reins_update_kill9_b()}
					</Note>
					<p>{m.reins_alive_health_p()}</p>
					<CodeBlock code="curl -s http://127.0.0.1:24543/health" />
				</Section>

				<Section id="daily-use">
					<CodeBlock
						code={`cd ~/projects/mi-proyecto
herdr`}
					/>
					<p>{m.reins_daily_p1()}</p>
					<CodeBlock code={`claude      # ${m.reins_daily_agent_comment()}`} />
					<p>
						{m.reins_daily_exit_a()} <kbd>Ctrl+B</kbd> {m.reins_daily_exit_b()} <kbd>Q</kbd>
						{m.reins_daily_exit_c()} <code>herdr</code> {m.reins_daily_exit_d()}
					</p>
					<p>{m.reins_daily_p2()}</p>
					<CodeBlock code="curl -s http://127.0.0.1:24543/agents | head -c 200" />
					<p>{renderRich(m.reins_daily_p3())}</p>
				</Section>

				<Section id="notifications">
					<p className="docs__section-lead">{m.reins_notif_lead()}</p>
					<p>{renderRich(m.reins_notif_p1())}</p>
					<p>{m.reins_notif_p2()}</p>
					<Note>{m.reins_notif_note()}</Note>
					<p>{renderRich(m.reins_notif_verify_p())}</p>
					<p>{renderRich(m.reins_notif_repair_p())}</p>
					<p>{renderRich(m.reins_notif_off_p())}</p>
					<CodeBlock
						code={`push:
  disabled: true   # ${m.reins_notif_off_comment()}`}
						label="~/.config/reins-hook/config.yaml"
						plain
					/>
				</Section>

				<Section id="devices">
					<p>{renderRich(m.reins_devices_lead())}</p>

					<Subtitle id="devices-bridge">{m.reins_devices_bridge_heading()}</Subtitle>
					<p>{renderRich(m.reins_devices_bridge_p1())}</p>
					<CodeBlock
						code={`deviceBridge:
  read: true
  control: true
  android: true
  ios: true`}
						label="~/.config/reins-hook/config.yaml"
						plain
					/>
					<CodeBlock
						code={`brew services restart reins-hook   # ${m.reins_devices_restart_brew_comment()}
curl -s http://127.0.0.1:24543/v1/devices`}
					/>
					<p>
						{renderRich(m.reins_devices_bridge_p2())}{" "}
						<DocLink to="gateway-restart">{m.reins_gateway_restart_heading()}</DocLink>.
					</p>

					<Subtitle id="devices-android">{m.reins_devices_android_heading()}</Subtitle>
					<p>{renderRich(m.reins_devices_android_step1())}</p>
					<Note tone="warning">{renderRich(m.reins_devices_android_platform_tools_note())}</Note>
					<p>{renderRich(m.reins_devices_android_step2())}</p>
					<p>{renderRich(m.reins_devices_android_step3())}</p>
					<CodeBlock
						code={`~/Library/Android/sdk/emulator/emulator -list-avds   # ${m.reins_devices_android_list_comment()}
adb devices -l                                       # ${m.reins_devices_android_adb_comment()}`}
					/>
					<p>{renderRich(m.reins_devices_android_step4())}</p>
					<p>{renderRich(m.reins_devices_android_boot())}</p>
					<p>{renderRich(m.reins_devices_android_physical())}</p>

					<Subtitle id="devices-ios">{m.reins_devices_ios_heading()}</Subtitle>
					<p>{renderRich(m.reins_devices_ios_step1())}</p>
					<CodeBlock
						code={`sudo xcode-select -s /Applications/Xcode.app   # ${m.reins_devices_ios_select_comment()}
xcrun simctl list devices available            # ${m.reins_devices_ios_list_comment()}`}
					/>
					<p>{renderRich(m.reins_devices_ios_step2())}</p>
					<CodeBlock
						code={`brew install baguette
which baguette   # ${m.reins_devices_ios_which_comment()}`}
					/>
					<p>{renderRich(m.reins_devices_ios_step3())}</p>
					<CodeBlock
						code={`xcrun simctl boot "iPhone 16"
open -a Simulator`}
					/>
					<p>
						{renderRich(m.reins_devices_ios_step4())}{" "}
						<DocLink to="gateway-restart">{m.reins_gateway_restart_heading()}</DocLink>.
					</p>
					<Note>{renderRich(m.reins_devices_ios_lifecycle_note())}</Note>
					<p>{renderRich(m.reins_devices_ios_port())}</p>
					<p>{renderRich(m.reins_devices_ios_heal())}</p>

					<Subtitle id="devices-troubleshooting">{m.reins_devices_trouble_heading()}</Subtitle>
					<p>{renderRich(m.reins_devices_trouble_logs())}</p>
					<ul className="docs-list">
						<li>{renderRich(m.reins_devices_trouble_404())}</li>
						<li>{renderRich(m.reins_devices_trouble_adb())}</li>
						<li>{renderRich(m.reins_devices_trouble_emulator())}</li>
						<li>{renderRich(m.reins_devices_trouble_unavailable())}</li>
						<li>{renderRich(m.reins_devices_trouble_xcrun())}</li>
						<li>{renderRich(m.reins_devices_trouble_ios_degraded())}</li>
					</ul>
				</Section>

				<Section id="extras">
					<p className="docs__section-lead">{m.reins_extras_lead()}</p>

					<Subtitle id="native-mode">{m.reins_install_fork_heading()}</Subtitle>
					<p>{renderRich(m.reins_install_fork_p1())}</p>
					<p>{m.reins_install_fork_p2()}</p>
					<CodeBlock
						code={`cp ~/.local/bin/herdr ~/.local/bin/herdr.stock   # ${m.reins_install_fork_backup_comment()}

# ${m.reins_install_fork_binary_comment()}
# ${m.reins_install_fork_asset_comment()}
cp herdr-macos-aarch64 ~/.local/bin/herdr
chmod +x ~/.local/bin/herdr
codesign --force -s - ~/.local/bin/herdr         # ${m.reins_install_fork_codesign_comment()}
herdr --version                                  # 0.9.0-preview…`}
						label="macOS / Linux"
					/>
					<p>{m.reins_install_fork_windows_p()}</p>
					<CodeBlock
						code={`herdr server stop                               # ${m.reins_install_fork_stop_comment()}
$dir = Split-Path (Get-Command herdr).Source    # ${m.reins_install_fork_dir_comment()}
Copy-Item $dir "$dir.stock" -Recurse           # ${m.reins_install_fork_backup_comment()}

# ${m.reins_install_fork_binary_comment()}
# ${m.reins_install_fork_asset_comment()}
Expand-Archive herdr-windows-x86_64.zip -DestinationPath $dir -Force
herdr --version                                 # 0.9.0-preview…`}
						label="Windows (PowerShell)"
					/>
					<p>{m.reins_install_fork_restart_p()}</p>
					<CodeBlock
						code={`herdr server stop
herdr server &                                   # ${m.reins_install_fork_tui_comment()}
herdr status | grep -E "protocol|version"        # ${m.reins_install_fork_protocol_comment()}`}
						label="macOS / Linux"
					/>
					<CodeBlock
						code={`herdr server                                     # ${m.reins_install_fork_window_comment()}
# ${m.reins_install_fork_other_window_comment()}
herdr status                                     # ${m.reins_install_fork_protocol_comment()}`}
						label="Windows (PowerShell)"
					/>
					<Note tone="warning">{m.reins_install_fork_note_restart()}</Note>
					<Note tone="warning">{renderRich(m.reins_install_fork_note_update())}</Note>
					<p>{m.reins_install_fork_fallback()}</p>

					<Subtitle id="mosh">{m.reins_install_mosh_heading()}</Subtitle>
					<p>{renderRich(m.reins_install_mosh_p1())}</p>
					<p>{m.reins_install_mosh_p2()}</p>
					<CodeBlock
						code={`brew install mosh        # macOS
sudo apt install mosh    # ${m.reins_install_mosh_apt_comment()}
sudo dnf install mosh    # ${m.reins_install_mosh_dnf_comment()}
sudo pacman -S mosh      # ${m.reins_install_mosh_pacman_comment()}`}
					/>
					<p>{renderRich(m.reins_install_mosh_p3())}</p>
					<CodeBlock
						code={`curl -s http://127.0.0.1:24543/health   # ${m.reins_install_mosh_health_comment()}`}
					/>
					<Note>{renderRich(m.reins_install_mosh_note())}</Note>
				</Section>

				<Section id="keep-running">
					<p className="docs__section-lead">{m.reins_alive_lead()}</p>

					<Subtitle id="keep-running-sleep">{m.reins_alive_sleep_heading()}</Subtitle>
					<p>{m.reins_alive_sleep_p1()}</p>
					<CodeBlock code="caffeinate -dims" label="macOS" />
					<p>{m.reins_alive_sleep_linux()}</p>
					<CodeBlock
						code={`systemd-inhibit --what=idle:sleep --why="agents running" sleep infinity`}
						label="Linux"
					/>
					<p>{m.reins_alive_sleep_windows()}</p>
					<CodeBlock
						code={`powercfg /change standby-timeout-ac 0
powercfg /change monitor-timeout-ac 0     # ${m.reins_alive_optional_comment()}
powercfg /change hibernate-timeout-ac 0   # ${m.reins_alive_optional_comment()}`}
						label="Windows (PowerShell admin)"
					/>

					<Subtitle id="keep-running-ssh">{m.reins_alive_tailscale_heading()}</Subtitle>
					<p>
						{m.reins_alive_tailscale_p1_a()} <code>tailscale up</code>. {m.reins_alive_tailscale_p1_b()}
					</p>
					<p>{m.reins_alive_tailscale_p2()}</p>
					<CodeBlock
						code={`tailscale status
sudo systemsetup -getremotelogin`}
						label="macOS"
					/>
					<CodeBlock
						code={`tailscale status
systemctl is-active ssh      # ${m.reins_alive_sshd_comment()}`}
						label="Linux"
					/>
					<CodeBlock
						code={`tailscale status
Get-Service sshd`}
						label="Windows (PowerShell)"
					/>

					<Subtitle id="keep-running-restart">{m.reins_alive_restart_heading()}</Subtitle>
					<p>
						{m.reins_alive_restart_p1()} <DocLink to="gateway-restart">{m.reins_gateway_restart_heading()}</DocLink>.
					</p>
				</Section>

				<Section id="updating">
					<p className="docs__section-lead">{m.reins_update_lead()}</p>
					<CodeBlock
						code={`reins-hook upgrade --dry-run   # ${m.reins_update_dryrun_comment()}
reins-hook upgrade`}
						label="macOS / Linux"
					/>
					<p>{m.reins_update_p1()}</p>

					<Subtitle id="updating-manual">{m.reins_update_manual_heading()}</Subtitle>
					<p>{m.reins_update_manual_p()}</p>
					<CodeBlock
						code={`brew update && brew upgrade reins-hook
reins-hook install         # ${m.reins_update_install_comment()}`}
						label="macOS / Linux (Homebrew)"
					/>
					<p>{renderRich(m.reins_update_tarball_p())}</p>
					<CodeBlock
						code={`scoop update reins-hook
reins-hook install         # ${m.reins_update_install_comment()}`}
						label="Windows (Scoop)"
					/>
					<p>
						{m.reins_update_manual_restart_p()}{" "}
						<DocLink to="gateway-restart">{m.reins_gateway_restart_heading()}</DocLink>.
					</p>

					<Subtitle id="updating-herdr">herdr</Subtitle>
					<p>{renderRich(m.reins_update_herdr_p1())}</p>
					<CodeBlock
						code={`herdr update
herdr integration install claude    # ${m.reins_update_herdr_repeat_comment()}
herdr integration install codex
herdr integration install opencode`}
					/>
					<Note tone="warning">{renderRich(m.reins_update_herdr_fork_note())}</Note>
				</Section>

				<Section id="troubleshooting">
					<div className="docs-faq">
						<details className="docs-faq__item">
							<summary>{m.reins_faq1_q()}</summary>
							<p>{m.reins_faq1_a1()}</p>
							<CodeBlock code="curl -s http://127.0.0.1:24543/agents | grep -c opencode" />
							<p>{m.reins_faq1_a2()}</p>
						</details>

						<details className="docs-faq__item">
							<summary>{m.reins_faq2_q()}</summary>
							<CodeBlock
								code={`tailscale status          # ${m.reins_faq2_comment1()}
tailscale ip -4           # ${m.reins_faq2_comment2()}`}
							/>
							<p>{renderRich(m.reins_faq2_a1())}</p>
						</details>

						<details className="docs-faq__item">
							<summary>{m.reins_faq3_q()}</summary>
							<p>
								{m.reins_faq3_a1_a()} <code>reins-hook install</code>
								{m.reins_faq3_a1_b()}
							</p>
							<CodeBlock code="reins-hook install" />
							<p>{m.reins_faq3_a2()}</p>
						</details>

						<details className="docs-faq__item">
							<summary>{m.reins_faq4_q()}</summary>
							<p>
								{m.reins_faq4_a1()} <code>authorized_keys</code>:
							</p>
							<CodeBlock
								code={`reins-hook keys           # ${m.reins_faq4_keys_comment()}
reins-hook revoke <id>    # ${m.reins_faq4_revoke_comment()}`}
							/>
							<p>{m.reins_faq4_a2()}</p>
						</details>

						<details className="docs-faq__item">
							<summary>{m.reins_faq5_q()}</summary>
							<p>
								{m.reins_faq5_a()}{" "}
								<DocLink to="devices-troubleshooting">{m.reins_devices_trouble_heading()}</DocLink>.
							</p>
						</details>

						<details className="docs-faq__item">
							<summary>{renderRich(m.reins_faq6_q())}</summary>
							<p>
								{m.reins_faq6_a()} <DocLink to="gateway-restart">{m.reins_gateway_restart_heading()}</DocLink>.
							</p>
						</details>
					</div>
				</Section>

				<Section id="security">
					<ul className="docs-list">
						<li>{renderRich(m.reins_security_item1())}</li>
						<li>{renderRich(m.reins_security_item2())}</li>
						<li>{renderRich(m.reins_security_item3())}</li>
						<li>{renderRich(m.reins_security_item4())}</li>
						<li>{renderRich(m.reins_security_item5())}</li>
					</ul>
				</Section>
			</div>

			<aside className="docs__aside">
				<Toc entries={sections} />
			</aside>
		</div>
	);
};
