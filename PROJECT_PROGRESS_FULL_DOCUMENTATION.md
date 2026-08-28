# Smart Wildlife Monitoring System

## Complete Project Progress and Handover

**Repository:** https://github.com/anuvarshini276-eng/smart-wildlife-monitoring  
**Local project folder:** `C:\Users\anuva\Documents\Codex\2026-08-19\create-react-project-run-project-successfully-2\smart-wildlife-monitoring`  
**Document updated:** August 22, 2026  
**Current milestone:** Stage 4 software preview — local YOLO detection, operator access, emergency contacts, and alert-audio simulation

---

## 1. Project Goal

The Smart Wildlife Monitoring System is an independent AI and IoT project for detecting animals near farms or agricultural boundaries.

The intended final workflow is:

```text
Camera / night-vision camera
        ↓
YOLO animal detection
        ↓
Python backend and safety rules
        ↓
Dashboard, detection history, and alerts
        ↓
Emergency contacts, bilingual calls, and local warning sound
        ↓
Future ESP32 / safe deterrent hardware integration
```

The current project does **not** energize a fence, make real calls, activate an alarm, or control physical hardware. Stage 3 produces detections and safety recommendations only.

---

## 2. Animal Classes

The trained model currently supports seven classes.

### Wild animals

- Elephant
- Wild Boar
- Deer
- Monkey

### Safe or domestic animals

- Cattle
- Goat
- Dog

### Future safety class

- Human detection is planned for a later model version.
- Human detection must have the highest safety priority.
- Any deterrent action must be blocked when a human is detected or possibly present.

---

## 3. Technology Used

### Frontend

- React 19
- Vite 8
- JavaScript
- Tailwind CSS 4
- React Router
- Lucide React icons

### Backend

- Python 3.12
- FastAPI
- Uvicorn
- SQLite
- Pillow
- Ultralytics YOLO11

### Model development

- Roboflow Universe datasets
- YOLO11-format annotations
- Google Colab with Tesla T4 GPU
- Ultralytics YOLO11n

### Version control

- Git
- GitHub

---

## 4. Stage 1 — Frontend Dashboard

Stage 1 created the responsive frontend using mock data only.

### Work completed

- Created the React and Vite project.
- Installed and configured Tailwind CSS.
- Added React Router navigation.
- Added Lucide icons.
- Created a reusable desktop sidebar and mobile navigation drawer.
- Created the top navbar with mock `System Online` status.
- Created a professional monitoring dashboard.
- Created reusable summary/status cards.
- Created the latest detection section.
- Created the recent detections table.
- Added mock system status information.
- Added pages and routes for:
  - Dashboard
  - Live Monitoring
  - Detection History
  - Analytics
  - Alerts
  - Animal Classes
  - Settings
- Added responsive layouts for laptop, tablet, and phone widths.
- Separated mock data from UI components.

### Dashboard cards

The dashboard displays dynamically calculated cards for:

- Total Detections
- Wild Animals
- Safe Animals
- Alerts Today

The cards are clickable and lead to relevant filtered pages.

### Detection History filters

Detection History now supports:

- Category: All, Wild, Safe, Human, or Unknown
- Minimum confidence: Any, 80%+, 90%+, or 95%+
- Alert status
- Date
- Clear all filters

The filters are stored in URL parameters so filtered dashboard links can open the correct view.

### Alert acknowledgement

`Awaiting acknowledgement` means that the system created an alert but an operator has not yet reviewed or acknowledged it.

The sensor or model confirms that it produced a detection. Human acknowledgement has a different purpose: it records that a responsible person saw the alert and is handling it. It is not supposed to relabel or retrain the prediction.

---

## 5. Stage 2 — Frontend Monitoring Simulation

Stage 2 added deterministic monitoring behaviour before connecting the real model.

### Demo Mode features

- Start Monitoring
- Stop Monitoring
- Session duration timer
- Simulated camera panel
- Simulate Next Detection
- Current detection information
- Bounding-box-style visual overlay
- Shared dashboard, history, and alert updates
- Reset simulation with confirmation

### Simulation sequence

The fixed sequence tests important safety cases:

```text
Elephant → Dog → Human → Unknown → low-confidence Deer
→ Wild Boar → Cattle → Monkey → Goat
```

This makes the demo predictable and suitable for testing the interface.

### Automatic simulated call workflow

Eligible simulated alerts automatically progress through:

```text
Queued → Calling → Completed
```

The interface also supports:

- Simulate Failed Call
- Retry Simulated Call

These are simulations only. No telephone call is currently made.

### Why the fence displays `De-energized`

The fence is deliberately shown as de-energized because:

- No ESP32 or physical hardware is connected.
- The current model is not authorized to trigger physical action.
- Low-confidence, unknown, human, or conflicting detections must remain blocked.
- Real deterrent control requires additional hardware safeguards and operator-approved rules.

The current interface must never suggest that physical protection hardware was activated when it was not.

### Animal Classes page

The page groups information into:

- Wild Animals
- Safe Animals
- Human
- Unknown

Selecting a category displays its classes, detection counts, confidence rule, and safety response. Human and Unknown remain simulated safety categories and are not part of the present trained model.

---

## 6. Dataset Preparation and YOLO Training

Seven YOLO11 datasets were collected as ZIP files:

- Elephant Dataset
- Wild Boar Detection
- Deer
- Monkey
- Cattle
- Goat
- Stray Dogs Detection

### Dataset preparation process

1. The individual datasets were downloaded from Roboflow Universe.
2. Their YOLO annotations and images were inspected.
3. The seven projects were merged into one consistent dataset.
4. Class IDs were remapped into one shared order.
5. A combined `data.yaml` was generated.
6. Images and labels were divided into train, validation, and test sets.
7. A merge report was created to record the combined dataset.
8. The resulting combined dataset contained approximately 10,292 images.
9. The combined ZIP was uploaded to Google Drive.
10. Google Drive was mounted in Colab and the ZIP was extracted to `/content/wildlife_yolo_dataset`.

Expected extracted structure:

```text
/content/wildlife_yolo_dataset/
├── data.yaml
├── images/
├── labels/
└── merge_report.json
```

### Training configuration

- Model family: Ultralytics YOLO11
- Starting model: YOLO11n
- Epochs: 30
- Image size: 640 × 640
- GPU: Tesla T4 in Google Colab
- Experiment output: Google Drive under `wildlife-training/yolo11n-experiment-1-3`
- Best checkpoint: `weights/best.pt`
- Last checkpoint: `weights/last.pt`

### Why `best.pt` is used

`best.pt` contains the checkpoint with the best validation performance during training. `last.pt` is only the final epoch checkpoint and is not necessarily the best-performing model.

### Final validation result observed during training

The final validation output showed approximately:

- Precision: 0.875
- Recall: 0.831
- mAP@50: 0.893
- mAP@50–95: 0.670

### Untouched test-set results

| Class | Precision | Recall | mAP@50 | mAP@50–95 |
|---|---:|---:|---:|---:|
| All classes | 0.832 | 0.763 | 0.857 | 0.626 |
| Elephant | 0.930 | 0.405 | 0.749 | 0.440 |
| Wild Boar | 0.840 | 0.707 | 0.834 | 0.471 |
| Deer | 0.806 | 0.924 | 0.936 | 0.762 |
| Monkey | 0.766 | 0.742 | 0.820 | 0.546 |
| Cattle | 0.986 | 1.000 | 0.995 | 0.954 |
| Goat | 0.744 | 0.885 | 0.897 | 0.680 |
| Dog | 0.752 | 0.680 | 0.771 | 0.529 |

### Interpretation

- Cattle and Deer currently perform strongly.
- Elephant precision is high, but recall is only 40.5%. This means that when the model reports Elephant it is often correct, but it misses many actual elephant examples.
- Dog, Wild Boar, and Monkey need additional diversity.
- Goat has relatively few test instances, so more independent examples are recommended.
- The model was not evaluated on a dedicated night-only test set.
- A daytime score must not be assumed to represent night-vision performance.

### Confusion matrix interpretation

The normalized confusion matrix showed strong diagonal performance for Cattle, Goat, Deer, and Wild Boar. Elephant had a significant background miss rate, consistent with its low recall. Background-related errors indicate that some real animals were missed or some background regions were incorrectly treated as animals.

---

## 7. Night-Vision Improvement Plan

The project primarily needs real night or infrared camera images. Darkening daytime images is useful augmentation but is not a replacement for real infrared data.

### Recommended class priority

1. Elephant
2. Dog
3. Wild Boar
4. Monkey
5. Goat
6. Deer
7. Cattle

### Free dataset sources identified

- NTLNP infrared wildlife object-detection dataset: https://huggingface.co/datasets/myyyyw/NTLNP
  - Includes Wild Boar, Roe Deer, Sika Deer, Cow, and Dog.
  - Contains 25,657 infrared images.
  - Uses Pascal VOC annotations.
  - Listed as CC BY 4.0.
- Elephant Detection: https://universe.roboflow.com/roboflow-universe-projects/elephant-detection-cxnt1
- Wild Boar Deterrent: https://universe.roboflow.com/deepanshu-thapa-bgz3j/wild-boar-deterrent/dataset/2
- Monkey Detection: https://universe.roboflow.com/aini-amira/monkey-detection-gkykm
- Nighttime near-infrared dataset: https://huggingface.co/datasets/feudh/dataset
- Wildlife Insights public data: https://www.wildlifeinsights.org/get-started/data-download/public
- Oxford Elephant Expedition: https://ora.ox.ac.uk/objects/uuid%3A1aba94dc-c49d-4e2a-8c41-424ed716bea6

Always review each dataset's licence and attribution requirements before redistributing or publishing it.

### Class remapping for future datasets

```text
elephant             → Elephant
boar / wild_boar     → Wild Boar
deer / roe deer      → Deer
monkey               → Monkey
cow / cattle         → Cattle
goat                 → Goat
dog / dog breeds     → Dog
```

Do not accidentally create separate classes such as `Adult Boar`, `Juvenile Boar`, individual dog breeds, or different deer species unless the complete application is intentionally redesigned for those classes.

### Fine-tuning rules

- Start from the current `best.pt`; do not start from zero unless there is a specific reason.
- Keep a backup of the existing `best.pt`.
- Use real infrared/night images from different cameras and environments.
- Include distant, partially hidden, blurred, and low-contrast animals.
- Include empty night scenes to reduce false positives.
- Remove duplicates and near-duplicate augmented copies.
- Keep a separate night test set from different camera locations or capture sequences.
- Do not place sequential camera-trap frames from the same event in both training and testing.
- After training, evaluate every class on the untouched night test set.

The new training run produces a new `best.pt`; it does not modify the old file stored on the laptop unless it is deliberately replaced.

---

## 8. Stage 3 — Real YOLO Image Detection

Stage 3 connects the React application to a local Python API and the trained YOLO11 model.

### Real AI Mode workflow

1. The user opens Live Monitoring.
2. The user switches from Demo Mode to Real AI Mode.
3. The frontend checks the backend and model status.
4. The user chooses a JPG, PNG, or WebP image.
5. The image is sent to the FastAPI backend.
6. The backend validates and decodes the image.
7. YOLO runs local CPU inference.
8. Bounding boxes and confidence values are returned.
9. The frontend draws proportional bounding boxes over the image.
10. Returned detections are stored in SQLite.
11. Dashboard and history data are updated.

### Supported upload rules

- File types: JPG, PNG, and WebP
- Maximum upload size: 10 MB
- YOLO inference image size: 640
- Initial inference threshold: 25%
- Operator-review threshold: 80%

### Backend API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Confirms that the backend is online |
| GET | `/model/status` | Reports whether `best.pt` is available and loaded |
| POST | `/detect/image` | Runs detection on an uploaded image |
| POST | `/detect/frame` | Frame-compatible detection endpoint for later work |
| GET | `/detections?limit=100` | Returns saved SQLite detection history |

Interactive API documentation is available at:

```text
http://127.0.0.1:8000/docs
```

### Detection response information

Each detection contains:

- Class name
- Wild, Safe, or Unknown category
- Confidence value
- Bounding-box coordinates
- Detection timestamp
- Model version
- Review status
- Alert recommendation

### SQLite storage

Real detections are stored locally in:

```text
backend/data/detections.db
```

The database contains the class, category, confidence, timestamp, bounding box, model version, review status, and alert recommendation.

The database is intentionally excluded from Git because it is generated runtime data.

---

## 9. Current Safety Logic

The backend has two different thresholds:

### 25% inference threshold

YOLO boxes below 25% are discarded immediately. This prevents extremely weak predictions from being shown.

### 80% review threshold

Detections between 25% and 79.99% can be displayed and saved, but they are marked for manual review.

```text
Confidence below 25%  → not returned
25% to below 80%      → manual review; action blocked
80% or higher, Wild   → wildlife alert recommended; pending review
80% or higher, Safe   → no alert required
Unknown class         → manual review; action blocked
Conflicting categories→ manual review; action blocked
```

### Important distinction

An alert recommendation is not permission to energize a fence or trigger a physical deterrent. Real hardware integration must include additional independent safeguards, an emergency cutoff, and human-safety handling.

### Known false-positive example

The current model identified a toy penguin as `Monkey` with 49% confidence. This happened because the model tried to match an unsupported object to one of its trained classes. The result correctly remained below the 80% review threshold, so deterrent action was blocked. More negative examples, unknown objects, and night backgrounds are needed to reduce this behaviour.

---

## 10. Current Project Structure

```text
smart-wildlife-monitoring/
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   └── detections.py
│   │   ├── services/
│   │   │   └── detection_service.py
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py
│   ├── data/
│   │   └── detections.db              Generated; not in Git
│   ├── models/
│   │   └── best.pt                    Required locally; not in Git
│   ├── tests/
│   │   └── test_api.py
│   ├── README.md
│   └── requirements.txt
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   │   └── MonitoringContext.jsx
│   ├── data/
│   │   └── mockData.js
│   ├── hooks/
│   ├── pages/
│   │   ├── Alerts.jsx
│   │   ├── Analytics.jsx
│   │   ├── Animals.jsx
│   │   ├── Dashboard.jsx
│   │   ├── History.jsx
│   │   ├── LiveMonitoring.jsx
│   │   └── Settings.jsx
│   ├── services/
│   │   └── api.js
│   ├── utils/
│   │   └── detectionRules.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── README.md
└── vite.config.js
```

---

## 11. How to Run the Project Locally

Open two PowerShell or Command Prompt windows.

### First-time backend setup

Run these from the project folder:

```powershell
py -3.12 -m venv backend\.venv
backend\.venv\Scripts\python -m pip install --upgrade pip
backend\.venv\Scripts\python -m pip install -r backend\requirements.txt
```

Copy the trained model to:

```text
backend/models/best.pt
```

### Start the backend

```powershell
backend\.venv\Scripts\python -m uvicorn app.main:app --app-dir backend --reload --port 8000
```

Backend checks:

```text
http://127.0.0.1:8000/health
http://127.0.0.1:8000/model/status
http://127.0.0.1:8000/docs
```

### Start the frontend

In the second terminal:

```powershell
npm install
npm run dev
```

Open the localhost URL printed by Vite, normally:

```text
http://localhost:5173
```

### Use real image detection

1. Open Live Monitoring.
2. Select Real AI Mode.
3. Confirm that the model status is online.
4. Choose a JPG, PNG, or WebP image.
5. Select Detect Animals.

The first inference can take longer because the backend loads the model lazily.

---

## 12. Verification Completed

The following checks were run on August 22, 2026:

- `npm run build` — passed
- `npm run lint` — passed
- Backend API tests — 3 passed

Backend tests cover:

- Health and model-status endpoints
- Rejection of unsupported file types
- Successful handling of an image containing no detections

---

## 13. Git and GitHub Process

### Repository

```text
https://github.com/anuvarshini276-eng/smart-wildlife-monitoring.git
```

### Enter the project folder in Command Prompt

```cmd
cd /d "C:\Users\anuva\Documents\Codex\2026-08-19\create-react-project-run-project-successfully-2\smart-wildlife-monitoring"
```

### Push changes

```cmd
git add .
git commit -m "Complete Stage 3 YOLO integration"
git push origin main
```

### Safe-directory fix used on Windows

Git previously reported dubious repository ownership because the project was created by a sandbox identity. The repository was approved using:

```cmd
git config --global --add safe.directory "C:/Users/anuva/Documents/Codex/2026-08-19/create-react-project-run-project-successfully-2/smart-wildlife-monitoring"
```

### LF-to-CRLF warnings

Messages such as `LF will be replaced by CRLF` are normal Windows line-ending warnings. They do not mean the code is broken and do not prevent committing.

### Files excluded by `.gitignore`

- `node_modules`
- Production build output
- Python virtual environments
- Python cache files
- `.env` secrets
- `best.pt` and other local PyTorch weights
- SQLite database and runtime cache
- Datasets
- Training output folders
- ZIP archives
- ONNX, TensorRT, and TensorFlow Lite exports

The source code, README files, requirements, frontend assets, and tests remain included in Git.

### Model backup

Because `best.pt` is excluded from GitHub, keep at least one backup in Google Drive or another safe storage location.

---

## 14. Google Colab Problems Encountered

### File not found in Google Drive

Errors such as:

```text
cp: cannot stat ... No such file or directory
```

occurred because the dataset ZIP had not been uploaded to the expected Google Drive path. The solution was to upload it through Google Drive, mount Drive in Colab, and locate the exact filename before copying.

### Python syntax error for a path

Typing this in a Python cell is invalid:

```text
path: /content/wildlife_yolo_dataset
```

Use Python assignment:

```python
path = "/content/wildlife_yolo_dataset"
```

or a shell command beginning with `!`, such as:

```python
!ls "/content/wildlife_yolo_dataset"
```

### Colab save timeout

Colab showed `Timed out attempting to save` while training. Training and notebook saving are separate processes. The safest approach is to write experiment results and weights directly into Google Drive, avoid reloading while an epoch is running, and download or copy `best.pt` as soon as training finishes.

---

## 15. Features Discussed for Later Stages

### Authentication and user setup

A login system is useful when the application supports multiple farms or users, personal contact lists, protected settings, and real alert actions.

Possible future roles:

- Farm owner
- Farm worker
- Administrator

Authentication was intentionally not added yet.

### Emergency contacts

Future users should be able to add contact numbers for:

- Farm owner
- Farm workers
- Other responsible emergency contacts

The system should try contacts according to a defined priority and retry/fail safely.

### Bilingual automated voice call

The planned call should state that a wild animal was detected and identify the monitored area in both Tamil and English.

Example meaning:

```text
Alert from the monitored farm area. A wild animal has been detected.
Please check the monitoring dashboard and respond safely.
```

This requires a telephony provider and backend integration. The current call workflow is still simulation-only.

### Local warning sound

A local speaker or siren may warn nearby farmers and workers. It should use safe, configurable patterns and must not be treated as a substitute for direct contact or emergency services.

### Live camera and video

Stage 3 currently accepts still images. Planned extensions include:

- Recorded-video processing
- Controlled live camera feed
- Frame sampling
- Detection cooldown and duplicate-event suppression
- Night camera testing

### Hardware and deterrent integration

Future ESP32 or hardware integration must remain a later controlled stage. Required safeguards include:

- Human detection and hard block
- Unknown-object block
- Low-confidence block
- Conflicting-detection block
- Emergency manual cutoff
- Hardware heartbeat/status confirmation
- Audit logging
- Operator-approved policy
- Compliance with local electrical and wildlife laws

---

## 16. Current Limitations

- The trained model supports only seven animal classes.
- Human is represented only in Demo Mode and is not trained in `best.pt`.
- Night performance has not been measured on a dedicated night test set.
- Elephant recall is currently weak.
- Unsupported objects can be forced into one of the seven known classes.
- Real Mode accepts still images, not a live camera stream.
- CPU inference can be slower than GPU inference.
- SQLite is local and not designed for multi-user production deployment.
- Authentication is not implemented.
- Real calls, SMS, push notifications, and local speakers are not connected.
- ESP32, fence, and deterrent hardware are not connected.
- Frontend and backend currently run locally and have not been deployed together.
- The Animal Classes page currently begins with a category chooser; if Wild Animals should always open by default, initialize its selected state to `wild` in a later refinement.

---

## 17. Recommended Next Steps

### Immediate model work

1. Download the free infrared NTLNP dataset.
2. Select only the relevant classes.
3. Convert Pascal VOC annotations to the required YOLO11 layout.
4. Add genuine night Elephant and Monkey examples.
5. Clean labels and remove duplicates.
6. Create a separate night-only test set.
7. Fine-tune from the current `best.pt`.
8. Compare old and new daytime and night metrics.
9. Replace `backend/models/best.pt` only if the new model is demonstrably better.
10. Restart the backend and run real-image regression tests.

### Application roadmap

1. Add recorded-video inference.
2. Add a controlled live-camera pipeline.
3. Improve detection-event grouping and cooldown handling.
4. Add login and user roles.
5. Add emergency contact management.
6. Integrate bilingual Tamil and English call delivery.
7. Add local warning-sound integration.
8. Add deployment configuration.
9. Design ESP32 communication with fail-safe hardware rules.
10. Add real hardware only after independent safety testing.

---

## 18. How to Replace the Model After Fine-Tuning

1. Stop the backend.
2. Back up the current file:

```text
backend/models/best.pt
```

3. Copy the newly trained `best.pt` into the same location.
4. Keep the seven class names and their order consistent.
5. Update `MODEL_VERSION` in `backend/app/config.py`.
6. Restart the backend.
7. Open `/model/status` and confirm that the model is ready.
8. Test known Wild, Safe, empty, unknown-object, daytime, and night images.
9. Confirm that low-confidence predictions remain blocked.

No frontend or API rewrite should be necessary when the model class names and response shape remain unchanged.

---

## 19. Final Current Status

The project has progressed from a mock responsive dashboard to a working local AI demonstration:

- Stage 1 responsive frontend: complete
- Clickable dashboard and history filters: complete
- Stage 2 deterministic monitoring simulation: complete
- Simulated call failure and retry workflow: complete
- Seven-class YOLO11 training: complete
- Test evaluation and confusion-matrix review: complete
- Local FastAPI model service: complete
- React-to-backend image upload: complete
- Bounding-box rendering: complete
- Local SQLite detection history: complete
- Frontend build and lint checks: passing
- Backend tests: passing
- Dedicated night-vision fine-tuning: pending
- Human model class: pending
- Login and contact management: pending
- Real bilingual call and local alarm: pending
- Live camera/video inference: pending
- ESP32 and physical deterrent integration: pending
- Full deployment: pending

### Stage 4 software-preview update — August 28, 2026

- Added a local operator-access and logout flow. This is explicitly a demo session, not production authentication.
- Added SQLite-backed emergency contacts with create, list, enable/pause, and delete actions.
- Added a Tamil-then-English browser voice-message preview.
- Added a short browser warning-sound preview.
- Added an on-screen emergency-contact call progression simulation.
- Added bilingual alert playback from alert cards.
- Kept real phone calls, SMS, sirens, fences, and deterrent hardware disconnected.
- The newly fine-tuned day/night model must still be downloaded, evaluated, and deliberately substituted for the local backend model.

This Stage 3 system is suitable for continued development and demonstrations, but it is not yet a production safety or hardware-control system.
