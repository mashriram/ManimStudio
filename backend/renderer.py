from manim import *
import json
import os

# CONSTANTS
CANVAS_WIDTH = 800
CANVAS_HEIGHT = 450
MANIM_FRAME_HEIGHT = 8.0
PIXEL_TO_UNIT = MANIM_FRAME_HEIGHT / CANVAS_HEIGHT


class UniversalScene(Scene):
    def construct(self):
        data_path = os.environ.get("SLIDE_DATA_PATH")
        if not data_path:
            return

        with open(data_path, "r") as f:
            slide_data = json.load(f)

        self.camera.background_color = "#1a1a1a"
        objects_map = {}

        # 1. CREATE
        for obj in slide_data["objects"]:
            mobj = self.create_object(obj)
            cx = obj["left"] - (CANVAS_WIDTH / 2)
            cy = obj["top"] - (CANVAS_HEIGHT / 2)
            mobj.move_to([cx * PIXEL_TO_UNIT, -cy * PIXEL_TO_UNIT, 0])
            if obj.get("angle"):
                mobj.rotate(-obj["angle"] * DEGREES)
            objects_map[obj["id"]] = mobj

        # 2. ANIMATE
        # Always start with a pause to ensure video has length
        self.next_section("start", skip_animations=False)
        self.wait(0.5)

        for i, obj in enumerate(slide_data["objects"]):
            mobj = objects_map.get(obj["id"])
            if not mobj:
                continue

            anim = obj.get("animationType", "Create")
            duration = obj.get("duration", 1.0)

            self.next_section(f"step_{i}_{obj['id']}", skip_animations=False)

            if anim == "Create":
                self.play(Create(mobj), run_time=duration)
            elif anim == "Write":
                self.play(Write(mobj), run_time=duration)
            elif anim == "FadeIn":
                self.play(FadeIn(mobj), run_time=duration)
            elif anim == "Grow":
                self.play(GrowFromCenter(mobj), run_time=duration)
            else:
                self.add(mobj)

            self.wait(0.1)

        self.next_section("end", skip_animations=False)
        self.wait(1.0)

    def create_object(self, obj):
        otype = obj.get("type", "rect")
        sx = obj.get("scaleX", 1.0)
        sy = obj.get("scaleY", 1.0)
        width = obj.get("width", 100) * sx * PIXEL_TO_UNIT
        height = obj.get("height", 100) * sy * PIXEL_TO_UNIT

        fill = obj.get("fill", "#fff")
        fill_op = 1 if (fill and fill != "transparent") else 0
        stroke = obj.get("stroke", "#fff")

        if otype == "rect":
            return Rectangle(
                width=width,
                height=height,
                color=fill,
                fill_opacity=fill_op,
                stroke_width=0,
            )

        if otype == "circle":
            return Circle(
                radius=width / 2, color=fill, fill_opacity=fill_op, stroke_width=0
            )

        if otype in ["textbox", "heading", "bullet"]:
            text = obj.get("text", "")
            fs = (obj.get("fontSize", 40) * 0.75) * sx
            align = obj.get("textAlign", "center")
            manim_align = {"left": "left", "right": "right"}.get(align, "center")
            lines = text.split("\n")
            if obj.get("isBullet", False) or otype == "bullet":
                lines = [
                    f"• {l}" if not l.strip().startswith("•") else l for l in lines
                ]
            return Paragraph(*lines, font_size=fs, color=fill, alignment=manim_align)

        if otype == "table":
            data = obj.get("tableData", [["-"]])
            str_data = [[str(c) for c in r] for r in data]

            # Manim Table Styling
            tbl = Table(
                str_data,
                include_outer_lines=True,
                line_config={"stroke_width": 2, "color": stroke},
                h_buff=0.6,
                v_buff=0.5,
            )
            # Scale to fit the visual bounding box drawn in Fabric
            tbl.scale_to_fit_width(width)
            return tbl

        if otype == "image":
            src = obj.get("src", "")
            if "media/uploads" in src:
                filename = src.split("media/uploads/")[-1]
                path = f"media/uploads/{filename}"
                if os.path.exists(path):
                    img = ImageMobject(path)
                    img.height = height
                    return img
            return Square(color=RED, fill_opacity=0.5).set_width(width)

        if "arrow" in otype:
            length = width
            if otype == "curved-arrow":
                return CurvedArrow(
                    LEFT * length / 2,
                    RIGHT * length / 2,
                    color=stroke,
                    angle=-TAU / 4,
                    stroke_width=4,
                )
            elif otype == "double-arrow":
                return DoubleArrow(
                    LEFT * length / 2,
                    RIGHT * length / 2,
                    color=stroke,
                    buff=0,
                    stroke_width=4,
                )
            else:
                return Arrow(
                    LEFT * length / 2,
                    RIGHT * length / 2,
                    color=stroke,
                    buff=0,
                    stroke_width=4,
                )

        return Dot(fill_opacity=0)
