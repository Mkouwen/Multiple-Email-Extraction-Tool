/**
 * Gmail Attachment Saver
 *
 * Saves attachments from every email carrying a given Gmail label into a
 * Drive folder. Safe to re-run: files already in the destination are skipped,
 * so repeated runs only pick up new mail.
 *
 * Configure the constants below, then run saveLabeledAttachments().
 *
 * Licensed under the MIT License. See LICENSE.
 */

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

/**
 * The Gmail label to process, exactly as it appears in the Gmail sidebar.
 * Nested labels need their full path, e.g. 'Clients/Acme'.
 */
const LABEL_NAME = 'YOUR_LABEL_HERE';

/**
 * Destination folder in Drive. Set exactly one of these:
 *
 *   FOLDER_ID   - the folder's ID, taken from its URL after '/folders/'.
 *                 Required for folders inside a Shared Drive.
 *   FOLDER_NAME - the folder's name, looked up in My Drive. Only used when
 *                 FOLDER_ID is left empty. Fails if the name isn't unique.
 */
const FOLDER_ID = '';
const FOLDER_NAME = 'Gmail Attachments';

/**
 * When true, logs what would be saved without writing anything to Drive.
 * Useful for checking the label and folder are right before committing.
 */
const DRY_RUN = false;

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function saveLabeledAttachments() {
  if (LABEL_NAME === 'YOUR_LABEL_HERE') {
    throw new Error('Set LABEL_NAME before running.');
  }

  const folder = resolveFolder_();
  const threads = GmailApp.search('label:"' + LABEL_NAME + '" has:attachment');

  let saved = 0;
  let skipped = 0;

  threads.forEach(function (thread) {
    thread.getMessages().forEach(function (message) {
      const attachments = message.getAttachments({
        includeInlineImages: false,
        includeAttachments: true
      });

      attachments.forEach(function (attachment) {
        const name = buildFileName_(message, attachment);

        if (folder.getFilesByName(name).hasNext()) {
          skipped++;
          return;
        }

        if (DRY_RUN) {
          Logger.log('Would save: %s', name);
        } else {
          folder.createFile(attachment.copyBlob()).setName(name);
        }
        saved++;
      });
    });
  });

  Logger.log('Mode: %s', DRY_RUN ? 'dry run (nothing written)' : 'live');
  Logger.log('Threads matched: %s', threads.length);
  Logger.log('Attachments %s: %s', DRY_RUN ? 'found' : 'saved', saved);
  Logger.log('Already present, skipped: %s', skipped);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Returns the destination folder, preferring FOLDER_ID when it is set.
 * Throws with an actionable message rather than guessing.
 */
function resolveFolder_() {
  if (FOLDER_ID) {
    try {
      return DriveApp.getFolderById(FOLDER_ID);
    } catch (e) {
      throw new Error(
        'No folder found for FOLDER_ID "' + FOLDER_ID + '". ' +
        'Check the ID and that this account can open it.'
      );
    }
  }

  const matches = DriveApp.getFoldersByName(FOLDER_NAME);
  if (!matches.hasNext()) {
    throw new Error(
      'No folder named "' + FOLDER_NAME + '" was found in My Drive. ' +
      'If it lives in a Shared Drive, set FOLDER_ID instead.'
    );
  }

  const folder = matches.next();
  if (matches.hasNext()) {
    throw new Error(
      'More than one folder is named "' + FOLDER_NAME + '". ' +
      'Set FOLDER_ID to remove the ambiguity.'
    );
  }
  return folder;
}

/**
 * Prefixes the original filename with the message date so identical names
 * from different emails don't collide in the destination folder.
 */
function buildFileName_(message, attachment) {
  const date = Utilities.formatDate(
    message.getDate(),
    Session.getScriptTimeZone(),
    'yyyy-MM-dd'
  );
  return date + ' - ' + attachment.getName();
}
