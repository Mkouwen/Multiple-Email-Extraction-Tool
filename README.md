# Gmail Attachment Saver

A small Google Apps Script that saves attachments from every email carrying a
given Gmail label into a Drive folder.

Useful when you have a batch of mail — a client thread, an expense label, a
year of invoices — and you want the files out of your inbox and into Drive
without opening each message.

## What it does

- Finds every message with the label you specify that has an attachment
- Saves each attachment to a Drive folder of your choosing
- Skips inline images, so email signature logos don't come along
- Prefixes each file with the message date (`2026-03-14 - invoice.pdf`) so
  identical filenames from different emails don't collide
- Skips files already present in the destination, so re-running it only picks
  up new mail
- Has a dry-run mode for checking your label and folder before writing anything

## Setup

1. Go to [script.google.com](https://script.google.com) and create a new
   project.
2. Replace the contents of `Code.gs` with the `Code.gs` from this repo.
3. Edit the configuration block at the top:
   - `LABEL_NAME` — your Gmail label, exactly as it appears in the sidebar.
     Nested labels need the full path, e.g. `Clients/Acme`.
   - `FOLDER_ID` or `FOLDER_NAME` — where the files should land. See below.
4. Save the file. **This matters:** Apps Script runs the saved version, and a
   syntax error means nothing compiles, so the function list comes up empty and
   running gives you a confusing "it was deleted" error.
5. Set `DRY_RUN = true`, select `saveLabeledAttachments` from the function
   dropdown, and run it. Approve the permissions prompt.
6. Check the Executions tab (clock icon, left sidebar) to confirm it found what
   you expected.
7. Set `DRY_RUN = false` and run it for real.

### Choosing the destination folder

Set `FOLDER_ID` to the folder's ID — the part of its URL after `/folders/` —
and leave `FOLDER_NAME` alone. This is required for folders inside a Shared
Drive, which name lookup does not reliably reach.

Otherwise leave `FOLDER_ID` empty and set `FOLDER_NAME`. The script looks the
name up in My Drive and fails loudly if there's no match or more than one,
rather than guessing or silently creating a duplicate.

## Permissions

The script runs under your own Google account and makes no outbound network
calls — there's no `UrlFetchApp` in it, and nothing is sent anywhere.

That said, Apps Script grants scopes at the project level, so approving it gives
the script read access to all of your Gmail and all of your Drive, not just the
one label and one folder it actually touches. That's inherent to the platform.
You'll also see an unverified-app warning, which is normal for a script you run
from your own project.

**Before you run it on work mail:** check the destination folder's sharing
settings, since new files inherit them. Many Workspace organizations also
restrict Apps Script or require review for scripts requesting Gmail scopes, and
copying attachments into Drive can interact with retention and eDiscovery
policies. Worth a word with your admin if the mail is sensitive.

## Limits

- Apps Script caps execution at roughly 6 minutes on consumer accounts and 30
  on Workspace. A few hundred messages finish comfortably; for much larger
  jobs, narrow the search by date and run it in batches.
- `GmailApp.search` returns at most 500 threads per call.
- Daily Drive and Gmail quotas apply and vary by account type.

## License

MIT. See [LICENSE](LICENSE).

---

Drafted with AI assistance and tested by hand.
