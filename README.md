# Retry failed turn

Adds a **Retry** button beside DSH's “This turn failed” notice so generation can continue without retyping a prompt.

- When DSH considers the failure continuable (rate limit, server, timeout, transport, empty response, or a closed stream), Retry sends the same empty continuation request as the composer's **Continue generating** action. The retry runs in a new balanced turn from committed history and is recorded as an empty `retry` user message.
- For other terminal failures, Retry sends a short localized **Continue** message, which starts a new turn so the model can keep working.
- The button is disabled while the turn is running, while another message is being sent or queued, or while the composer holds a draft or attachments. A disabled button's tooltip says why.

The plugin replaces the shipped `turn-error` Chat row with the same title, message, error code, and error dot plus the Retry control. It adds no model requests beyond the retry the user explicitly clicks, and collects no data. Disable the plugin to restore the shipped row without the button.

## Install

- **DSH plugin market (Discover):** add the index source
  `https://raw.githubusercontent.com/akisukaro/dsh-turn-error-retry/main/index.json`
  (or the jsDelivr mirror
  `https://cdn.jsdelivr.net/gh/akisukaro/dsh-turn-error-retry@main/index.json`)
  and install **Retry failed turn** from it.
- **Local directory:** open **Plugins**, choose **Add plugin**, and select this repository's directory.
- **From this repository:** the package is a normal DSH bundle; any local-directory install consumes the repository root.

The market entry installs version 1.0.0 from the pinned Git commit through pnpm, so the installing Host needs Git available.


## Where it appears

Open a session whose latest turn ended in a terminal failure. The **Retry** button sits on the right of the “This turn failed” row, next to the failure code.
