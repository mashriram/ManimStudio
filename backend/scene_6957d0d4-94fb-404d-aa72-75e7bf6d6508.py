from manim import *

class Scene_6957d0d4_94fb_404d_aa72_75e7bf6d6508(Scene):
    def construct(self):
        # --- Slide: slide-1 ---
        obj_07537908_4a28_45c2_b65c_0552f34541f2 = Circle(radius=0.638, color='#3b82f6', fill_opacity=0.5)
        obj_07537908_4a28_45c2_b65c_0552f34541f2.move_to([-5.409, 0.284, 0])
        obj_d6f261d9_e717_44f8_916a_67f679e46acf = Square(side_length=1.778, color='#ef4444', fill_opacity=0.5)
        obj_d6f261d9_e717_44f8_916a_67f679e46acf.move_to([-1.191, 0.480, 0])
        obj_6cca2e23_76ef_4301_b41f_1956970137cb = Text('Hello Manim', font_size=36, color='#ffffff')
        obj_6cca2e23_76ef_4301_b41f_1956970137cb.move_to([-1.051, 0.438, 0])

        # Animations
        self.play(Create(obj_07537908_4a28_45c2_b65c_0552f34541f2), run_time=1.0)
        self.play(Create(obj_d6f261d9_e717_44f8_916a_67f679e46acf), run_time=1.0)
        self.play(Write(obj_6cca2e23_76ef_4301_b41f_1956970137cb), run_time=1.0)
        self.wait(1)
        self.clear()

