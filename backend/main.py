import os
import shutil
import uuid
import json
import subprocess
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List, Dict, Any

app = FastAPI()

# --- CONFIG ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MEDIA_DIR = os.path.join(BASE_DIR, "media")
UPLOAD_DIR = os.path.join(MEDIA_DIR, "uploads")

# Ensure dirs exist
if os.path.exists(MEDIA_DIR):
    # Optional: Clean old renders on restart to prevent confusion
    # shutil.rmtree(MEDIA_DIR)
    pass
os.makedirs(UPLOAD_DIR, exist_ok=True)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ROUTES
@app.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    try:
        ext = file.filename.split(".")[-1] if "." in file.filename else "png"
        filename = f"{uuid.uuid4()}.{ext}"
        file_path = os.path.join(UPLOAD_DIR, filename)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        return {"url": f"http://localhost:8000/media/uploads/{filename}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class RenderRequest(BaseModel):
    slides: List[Dict[str, Any]]


@app.post("/render")
async def render_slides(req: RenderRequest):
    job_id = str(uuid.uuid4())[:8]
    results = []

    for index, slide in enumerate(req.slides):
        slide_dir = os.path.join(MEDIA_DIR, job_id, f"slide_{index}")
        os.makedirs(slide_dir, exist_ok=True)

        # Save Input JSON
        input_json_path = os.path.join(slide_dir, "input_data.json")
        with open(input_json_path, "w") as f:
            json.dump(slide, f)

        # Run Manim
        env = os.environ.copy()
        env["SLIDE_DATA_PATH"] = input_json_path

        # We use a fixed output name 'final' to make searching easier
        cmd = [
            "manim",
            "-ql",
            "--media_dir",
            slide_dir,
            "--save_sections",
            "-o",
            "final.mp4",
            "renderer.py",
            "UniversalScene",
        ]

        try:
            print(f"🎬 Rendering Slide {index}...")
            subprocess.run(
                cmd, env=env, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE
            )

            # --- FILE HUNTING STRATEGY ---
            video_url = None
            json_url = None

            # Walk through the slide directory to find the generated files
            print(f"🔎 Scanning {slide_dir}")
            for root, dirs, files in os.walk(slide_dir):
                for f in files:
                    # Find the Video
                    if f == "final.mp4":
                        abs_path = os.path.join(root, f)
                        rel_path = os.path.relpath(abs_path, MEDIA_DIR)
                        video_url = f"http://localhost:8000/media/{rel_path}"
                        print(f"   ✅ Video: {rel_path}")

                    # Find the Sections JSON
                    # Manim might name it 'final.mp4.json' or 'UniversalScene.json'
                    if f.endswith(".json") and f != "input_data.json":
                        abs_path = os.path.join(root, f)
                        rel_path = os.path.relpath(abs_path, MEDIA_DIR)
                        json_url = f"http://localhost:8000/media/{rel_path}"
                        print(f"   ✅ JSON:  {rel_path}")

            if not video_url:
                raise Exception("Manim finished but 'final.mp4' was not found.")

            results.append(
                {"slideId": slide.get("id"), "videoUrl": video_url, "jsonUrl": json_url}
            )

        except subprocess.CalledProcessError as e:
            print(f"❌ Manim Failed: {e.stderr.decode()}")
            raise HTTPException(status_code=500, detail="Manim Render Failed")
        except Exception as e:
            print(f"❌ Server Error: {str(e)}")
            raise HTTPException(status_code=500, detail=str(e))

    return {"slides": results}


app.mount("/media", StaticFiles(directory=MEDIA_DIR), name="media")

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
