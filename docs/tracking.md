# What the site records

One function, `track()` in `src/scripts/analytics.ts`, sends every event. It runs only on the published address.
Each event goes to Google Analytics, and onto the data layer for Google Tag Manager.

## Added to every event

`page_type` (home, lessons, lab, practice ...), `signed_in` (yes, no); on a lesson also `lesson_id`, `lesson_level`, `module_id`.

## Events

| Event | When | Its own parameters |
| --- | --- | --- |
| `lesson_view` | A lesson opens (also while it still asks for sign-in) | |
| `section_view` | A section of a lesson comes into view | `section_id` |
| `lesson_done`, `lesson_undone` | The done button | |
| `quiz_answer` | A question is answered, anywhere | `question_id`, `correct`, `answer` |
| `walk_complete` | The last step of a walkthrough | `walk_title`, `steps` |
| `code_copy` | A code block is copied | |
| `lab_start` | First touch of a lab on a page | `lab_id` |
| `mission_pass`, `lab_complete` | A lab goal is passed; all of them | `lab_id`, `mission_id` |
| `sim_ready`, `duck_command` | Duck Lab starts; a movement is asked for in words | `lab_id`, `command` |
| `practice_complete`, `clock_complete` | A practice set or timed round ends | `score`, `total` |
| `level_test_start`, `level_test_complete` | Level tests | `level`, `score`, `passed` |
| `sign_in_wall_view` | A signed-out reader is asked to sign in | `reason` (`lessons`, `minutes`) |
| `sign_in_start`, `sign_up`, `login`, `sign_in_error`, `logout`, `account_delete` | Accounts | `method`, `code` |
| `search`, `select_content` | Site search, and a result chosen | `search_term`, `results`, `item_id` |
| `ui_click` | Any link or button | `element_text`, `element_id`, `element_type`, `area`, `link_url` |
| `ui_change` | A slider, tick box, choice or number is changed | `element_id`, `element_type`, `value`, `area` |
| `scroll_depth` | 25, 50, 75, 100 per cent of a page | `percent` |
| `donate_click` | The donation button | `area` |
| `theme_change`, `progress_export`, `progress_import`, `progress_reset` | Settings | `theme` |
| `exception` | A script error (five per page at most) | `description`, `fatal` |

Analytics adds `page_view`, `session_start`, `first_visit` and `user_engagement` itself, and with enhanced
measurement on, outbound clicks and file downloads.

Email addresses and long numbers are removed from text before it is sent. Typed text is not read, except the search box.
The funnel to sign-up is `sign_in_wall_view` → `sign_in_start` → `sign_up`.

## Set up in Google Analytics

Do this before publishing: reports on a custom parameter start from the day it is registered.

1. Admin, Custom definitions: add event-scoped dimensions for `page_type`, `signed_in`, `lesson_id`, `lesson_level`,
   `module_id`, `section_id`, `question_id`, `correct`, `answer`, `lab_id`, `mission_id`, `element_text`, `element_id`,
   `area`, `link_url`, `value`, `level`, `passed`, `code`, `command`, `reason`. Add custom metrics for `score`, `total`, `results`.
2. Admin, Data retention: choose 14 months.
3. Admin, Data streams: check that enhanced measurement is on.
4. Mark `sign_up`, `lesson_done` and `lab_complete` as key events.

One reader's events in order: Explore, User explorer. The user ID there is the User UID under Firebase Authentication.
For every raw event, link the property to BigQuery.

## Google Tag Manager (optional)

Put your container ID in `gtmId` in `src/config.ts`. Every event arrives as the custom event `bb_event`, with its name in
`bb_name` and its parameters beside it. Use one trigger on `bb_event` and Data Layer Variables for the rest.

Do not add a GA4 event tag for this same Analytics property: the site already sends to it, so each event would count twice.
Use Tag Manager for other tools. Parameters stay on the data layer between events, so read only those listed for an event.
