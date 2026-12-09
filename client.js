/**
 * Browser half of the turn-error retry bundle.
 *
 * It is a Client-only capability: the shipped `turn-error` Chat renderer is
 * replaced by the same notice plus a Retry button. A retry reuses the official
 * recovery paths:
 *   - DSH's continuable failure projects its `turn/end` seq through
 *     `conversationContinuation`; an empty `session.prompt([], 'queue')` is the
 *     same request the composer's Continue generating action sends.
 *   - Other failures are retried by sending a short, localized Continue message,
 *     because the Host refuses empty continuation for non-continuable codes.
 */
window.__ModuleLoader__.load({
  id: 'dsh-turn-error-retry',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** Locale namespace owned by this Client half. */
    const NS = 'turnErrorRetry'

    const zh = {
      'turnError': '本轮运行失败',
      'taskStopped': '任务已停止',
      'failure.auth': 'API 密钥无效',
      'failure.accountSignedOut': '任务已因退出 DeepSeek 登录而停止。',
      'failure.interrupted': 'DSH 进程在本轮完成前退出，重新启动后本轮已中止。未完成的工具调用结果未知。',
      'failure.accountSignInRequired': '请先登录 DeepSeek，并确认请求地址支持账号认证。',
      'failure.quota': '当前请求的额度已用尽',
      'retry.action': '重试',
      'retry.aria': '重试本轮生成',
      'retry.waiting': '重试中…',
      'retry.tooltip': '继续生成',
      'retry.fallback.tooltip': '发送一条“继续”消息，让模型接着生成',
      'retry.continueMessage': '继续',
      'retry.failed': '重试失败：{message}',
      'retry.unknown': '未知错误',
      'blocked.running': '本轮正在生成，请稍候',
      'blocked.closed': '会话当前不可重试',
      'blocked.subagent': '子会话不支持重试',
      'blocked.pending': '已有消息正在发送，请稍候',
      'blocked.phase': '输入框正忙，请稍候',
      'blocked.draft': '请先发送或清空输入框中的内容',
      'blocked.attachments': '请先发送或移除输入框中的附件',
      'blocked.queued': '已有排队消息，请稍候',
      'blocked.waiting': '正在重试…',
    }

    const en = {
      'turnError': 'This turn failed',
      'taskStopped': 'Task stopped',
      'failure.auth': 'Invalid API key',
      'failure.accountSignedOut': 'Stopped because you signed out of DeepSeek.',
      'failure.interrupted': 'The DSH process exited before this turn finished. Unfinished tool results are unknown.',
      'failure.accountSignInRequired': 'Sign in to DeepSeek first, and make sure the endpoint supports account authentication.',
      'failure.quota': 'The quota for this request is used up',
      'retry.action': 'Retry',
      'retry.aria': 'Retry this turn',
      'retry.waiting': 'Retrying…',
      'retry.tooltip': 'Continue generating',
      'retry.fallback.tooltip': 'Send a Continue message so the model keeps generating',
      'retry.continueMessage': 'Continue',
      'retry.failed': 'Retry failed: {message}',
      'retry.unknown': 'unknown error',
      'blocked.running': 'This turn is still generating; wait for it to finish',
      'blocked.closed': 'This session cannot retry right now',
      'blocked.subagent': 'Subagent sessions do not support retry',
      'blocked.pending': 'A message is already being sent; wait for it',
      'blocked.phase': 'The composer is busy; wait a moment',
      'blocked.draft': 'Send or clear the composer draft first',
      'blocked.attachments': 'Send or remove the composer attachments first',
      'blocked.queued': 'A queued message is waiting; wait for it',
      'blocked.waiting': 'Retrying…',
    }

    const ROW_STYLE = {
      display: 'grid',
      gridTemplateColumns: '10px minmax(0, 1fr) auto',
      gap: '8px',
      alignItems: 'start',
      padding: '2px 0',
      fontSize: '13px',
      lineHeight: '20px',
    }
    const DOT_STYLE = {
      width: '6px',
      height: '6px',
      marginTop: '7px',
      marginLeft: '2px',
      borderRadius: '50%',
      background: 'var(--dsw-alias-state-error-primary)',
    }
    const COPY_STYLE = { minWidth: 0, overflowWrap: 'anywhere' }
    const TITLE_STYLE = {
      marginRight: '6px',
      color: 'var(--dsw-alias-state-error-primary)',
      fontWeight: 600,
    }
    const MESSAGE_STYLE = { color: 'var(--dsw-alias-label-secondary)' }
    const SIDE_STYLE = {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      minHeight: '20px',
    }
    const CODE_STYLE = {
      color: 'var(--dsw-alias-label-tertiary)',
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
      fontSize: '11px',
      lineHeight: '16px',
    }
    const ERROR_STYLE = {
      display: 'block',
      marginTop: '2px',
      color: 'var(--dsw-alias-state-error-primary)',
    }

    /** Inline button style keeps the control local and theme-driven. */
    function buttonStyle(disabled, hover, focused) {
      const active = !disabled
      return {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        height: '22px',
        padding: '0 8px',
        border: '1px solid var(--dsw-alias-border-l2)',
        borderRadius: '7px',
        background: active && hover ? 'var(--dsw-alias-bg-layer-2)' : 'transparent',
        color: active && hover
          ? 'var(--dsw-alias-label-primary)'
          : 'var(--dsw-alias-label-secondary)',
        font: 'inherit',
        fontSize: '12px',
        lineHeight: 1,
        whiteSpace: 'nowrap',
        cursor: active ? 'pointer' : 'default',
        opacity: disabled ? 0.55 : 1,
        outline: focused ? '1.5px solid var(--dsw-alias-brand-primary)' : 'none',
        outlineOffset: focused ? '2px' : '0',
      }
    }

    /** Localized copy for the failure codes the shipped notice localizes too. */
    function failureMessage(data, t) {
      switch (data.code) {
        case 'ACCOUNT_SIGNED_OUT': return t('failure.accountSignedOut')
        case 'INTERRUPTED': return t('failure.interrupted')
        case 'ACCOUNT_SIGN_IN_REQUIRED': return t('failure.accountSignInRequired')
        case 'QUOTA':
        case 'ACCOUNT_QUOTA': return t('failure.quota')
        case 'AUTH': return t('failure.auth')
        default: return data.message
      }
    }

    /** Small refresh glyph drawn inline so the plugin imports no Client package. */
    function RetryIcon() {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: 13,
        height: 13,
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block', flex: 'none' },
      },
      h('path', {
        d: 'M13.15 6.6A5.35 5.35 0 1 0 13.1 9.9',
        stroke: 'currentColor',
        strokeWidth: 1.5,
        strokeLinecap: 'round',
      }),
      h('path', {
        d: 'M13.35 3.35v3.5h-3.5',
        stroke: 'currentColor',
        strokeWidth: 1.5,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }))
    }

    /**
     * Build the renderer with the live Client services it calls.
     * @param ctx - this Client plugin's context (lazily resolves the Conversation service).
     * @param sessions - Client sessions service (`binding(sessionId)` -> Session face).
     * @returns keyed Chat Node component for the `turn-error` kind.
     */
    function createTurnErrorRetryView(ctx, sessions) {
      /**
       * Replacement renderer for the shipped terminal-failure row.
       * @param props - keyed Chat Node props: node, locale t, and session-scope hooks.
       */
      return function TurnErrorRetryView(props) {
        const { node, t, sessionId, useSession, useProjection, useInput, useChat } = props
        const data = node.data

        // `undefined` means the projection has not arrived yet; `null` means the
        // session has no continuable failure. Only the latter enables fallback.
        const continuation = useProjection('conversationContinuation')
        const latestTurn = useChat(chat => {
          const order = chat && chat.timeline && chat.timeline.turnOrder
          return Array.isArray(order) && order.length > 0 ? order[order.length - 1] : undefined
        })

        const running = useSession(s => s?.running === true)
        const removed = useSession(s => s?.removed === true)
        const open = useSession(s => (s ? s.openState === 'open' : false))
        const subagent = useSession(s => (s ? s.subagent !== null : true))
        const phase = useInput(s => (s ? s.phase : 'sending'))
        const draft = useInput(s => (s ? s.draft : ''))
        const attachmentCount = useInput(s => (s ? s.attachmentIds.length : 0))

        const [busy, setBusy] = React.useState(false)
        const [error, setError] = React.useState(null)
        const [hover, setHover] = React.useState(false)
        const [focused, setFocused] = React.useState(false)
        const busyTimer = React.useRef(null)

        React.useEffect(() => () => {
          if (busyTimer.current !== null) clearTimeout(busyTimer.current)
        }, [])

        const official = continuation !== undefined && continuation === data.seq
        const fallback = continuation !== undefined && !official && latestTurn === data.turn
        const showRetry = official || fallback

        let blockReason = null
        if (busy) blockReason = t('blocked.waiting')
        else if (running) blockReason = t('blocked.running')
        else if (removed || !open) blockReason = t('blocked.closed')
        else if (subagent) blockReason = t('blocked.subagent')
        else if (phase !== 'plain') blockReason = t('blocked.phase')
        else if (draft.trim() !== '') blockReason = t('blocked.draft')
        else if (attachmentCount > 0) blockReason = t('blocked.attachments')

        async function retry() {
          if (!showRetry || blockReason !== null) return
          const binding = sessions.binding(sessionId)
          if (binding === undefined) {
            setError(t('blocked.closed'))
            return
          }
          setError(null)
          setBusy(true)
          // A continuable failure uses the composer's own Continue generating
          // submission: the same input shell the bottom-right primary action
          // drives, so empty input, submission feedback, and Host admission are
          // exactly the shipped path.
          if (official) {
            try {
              const conversation = ctx.get('conversation')
              const input = conversation && conversation.input && conversation.input.for(binding.ctx)
              if (input !== undefined && input !== null && typeof input.submit === 'function') {
                input.submit('queue', 'click', true)
                if (busyTimer.current !== null) clearTimeout(busyTimer.current)
                busyTimer.current = setTimeout(() => {
                  busyTimer.current = null
                  setBusy(false)
                }, 2000)
                return
              }
            } catch (shellFailure) {
              // Fall through to the direct Session prompt below.
            }
          }
          try {
            const content = official ? [] : [{ type: 'text', text: t('retry.continueMessage') }]
            const result = await binding.session.prompt(content, 'queue')
            if (result !== undefined && result.ok === false) {
              const reason = result.error
              const detail = reason && (reason.message || reason.code)
                ? (reason.message || reason.code)
                : t('retry.unknown')
              setError(t('retry.failed', { message: detail }))
              setBusy(false)
            }
            // Success leaves the button disabled until the new turn publishes.
          } catch (failure) {
            const detail = failure instanceof Error && failure.message !== ''
              ? failure.message
              : String(failure)
            setError(t('retry.failed', { message: detail }))
            setBusy(false)
          }
        }

        const message = failureMessage(data, t)
        const title = data.code === 'ACCOUNT_SIGNED_OUT' || data.code === 'INTERRUPTED'
          ? t('taskStopped')
          : t('turnError')
        const tooltip = blockReason ?? (official ? t('retry.tooltip') : t('retry.fallback.tooltip'))
        const disabled = blockReason !== null

        return h('div', { style: ROW_STYLE },
          h('span', { style: DOT_STYLE, 'aria-hidden': true }),
          h('div', { style: COPY_STYLE, role: 'status' },
            h('span', { style: TITLE_STYLE }, title),
            h('span', { style: MESSAGE_STYLE }, message),
            error === null ? null : h('span', { style: ERROR_STYLE }, error)),
          h('div', { style: SIDE_STYLE },
            data.code !== undefined && data.code !== 'INTERRUPTED'
              ? h('code', { style: CODE_STYLE }, data.code)
              : null,
            showRetry
              ? h('button', {
                type: 'button',
                style: buttonStyle(disabled, hover, focused),
                disabled,
                title: tooltip,
                'aria-label': t('retry.aria'),
                'aria-busy': busy,
                onMouseEnter: () => { setHover(true) },
                onMouseLeave: () => { setHover(false) },
                onFocus: () => { setFocused(true) },
                onBlur: () => { setFocused(false) },
                onClick: event => {
                  event.stopPropagation()
                  void retry()
                },
              }, h(RetryIcon), busy ? t('retry.waiting') : t('retry.action'))
              : null))
      }
    }

    return {
      inject: ['slots', 'sessions', 'locale'],
      apply(ctx) {
        const View = createTurnErrorRetryView(ctx, ctx.sessions)
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'turn-error-retry: dictionaries')
        ctx.slots.inject('conversation.chat.node', () => ctx.slots.register({
          name: 'conversation.chat.node',
          key: 'turn-error',
          locale: NS,
          priority: -1,
        }, View))
      },
    }
  },
})
