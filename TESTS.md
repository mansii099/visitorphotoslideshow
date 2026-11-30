# Test plan and results

## Automated tests
Run `npm test`.

| Case | Expected result | Automated |
|---|---|---|
| JPG within 8 MB | Accepted | Pass |
| GIF / unsupported MIME | Rejected | Pass |
| Image larger than 8 MB | Rejected | Pass |
| Empty file | Rejected | Pass |
| Blank visitor name | Rejected | Pass |
| No selected photos | Rejected | Pass |
| Consent not checked | Rejected | Pass |
| Valid name, photo and consent | Accepted | Pass |

## Manual end-to-end checklist
Run `npm run dev` and test in a modern browser.

| Case | Steps | Expected result | Result |
|---|---|---|---|
| First visit | Enter name, choose image, check consent, submit | Success notice; photo appears | To be run by submitter |
| Consent gate | Submit without consent | Error; no upload | To be run by submitter |
| Returning visitor | Submit, refresh page, submit again | Welcome-back notice; previous image remains | To be run by submitter |
| Slideshow | Open Photo wall with 2+ images | Image advances every 7 seconds | To be run by submitter |
| Invalid file | Choose GIF or file over 8 MB | Validation error | To be run by submitter |
| Delete | Open Manage photos and delete a test image | Image disappears from wall | To be run by submitter |
| Concurrent visitors | Submit from two browser profiles at nearly the same time (cloud mode) | Both photos persist; neither overwrites the other | To be run by submitter |
| Cross-device sync | Upload from phone; open Photo wall on TV (cloud mode) | New photo appears on TV | To be run by submitter |

**Important:** Do not claim manual cases passed until you have run them. Record actual results and browser/device details before submission.
