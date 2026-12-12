"""Fintech AI Toolbox — Manim Community benchmark scene template.

Preview:  manim -pql benchmark_scene.py BenchmarkScene
Final:    manim -qh benchmark_scene.py BenchmarkScene
Requires: pip install manim (Python >= 3.9, FFmpeg). Roboto installed locally for the font.
"""
from manim import (
    DOWN, LEFT, RIGHT, UP, THIN, LIGHT,
    Create, FadeIn, GrowFromEdge, Line, Rectangle, Scene, Text, ValueTracker,
    VGroup, always_redraw, config, linear, smooth,
)

BG, IVORY, SLATE, MUTED = "#0A1624", "#E8E7DF", "#8295A8", "#697889"
TEAL, AMBER, LINE = "#48B9A7", "#D9AD68", "#263747"
FONT = "Roboto"

config.background_color = BG

METRICS = [  # illustrative reference data — replace with data/<slug>.json
    ("CPU consumption", 100.0, 54.7, "%"),
    ("Namespace cost ($)", 8.02, 5.47, ""),
    ("Efficiency index", 72.4, 94.8, ""),
]


class BenchmarkScene(Scene):
    def construct(self):
        eyebrow = Text("BENCHMARK · REFERENCE DATA", font=FONT, weight=LIGHT, color=TEAL).scale(0.32)
        title = Text("Same workload. Less compute.", font=FONT, weight=THIN, color=IVORY).scale(0.9)
        header = VGroup(eyebrow, title).arrange(DOWN, aligned_edge=LEFT, buff=0.2).to_corner(UP + LEFT, buff=0.7)
        self.play(FadeIn(eyebrow, shift=UP * 0.1), run_time=0.5)
        self.play(FadeIn(title, shift=UP * 0.2), run_time=0.9, rate_func=smooth)

        width = 8.0
        rows = VGroup()
        for i, (name, base, result, unit) in enumerate(METRICS):
            top = 1.0 - i * 1.5
            scale_max = max(base, result)
            label = Text(name, font=FONT, weight=LIGHT, color=SLATE).scale(0.36)
            label.move_to([-6.2, top + 0.35, 0], aligned_edge=LEFT)
            track = Line([-6.2, top - 0.35, 0], [-6.2 + width, top - 0.35, 0], color=LINE, stroke_width=3)
            base_x = -6.2 + width * base / scale_max
            base_mark = Line([base_x, top - 0.5, 0], [base_x, top - 0.2, 0], color=AMBER, stroke_width=3)
            tracker = ValueTracker(base)

            def make_bar(tr=tracker, top=top, smax=scale_max):
                w = max(0.001, width * tr.get_value() / smax)
                return Rectangle(width=w, height=0.06, fill_color=TEAL, fill_opacity=1, stroke_width=0).move_to(
                    [-6.2 + w / 2, top - 0.35, 0]
                )

            def make_value(tr=tracker, top=top, unit=unit):
                return Text(f"{tr.get_value():.1f}{unit}", font=FONT, weight=THIN, color=IVORY).scale(0.8).move_to(
                    [3.4, top + 0.1, 0], aligned_edge=LEFT
                )

            bar = always_redraw(make_bar)
            value = always_redraw(make_value)
            pct = (result - base) / base * 100
            delta = Text(f"{pct:+.1f}%", font=FONT, weight=LIGHT, color=TEAL).scale(0.4).move_to([5.6, top + 0.1, 0])
            rows.add(VGroup(label, track, base_mark, bar, value, delta))

            self.play(FadeIn(label), Create(track), GrowFromEdge(base_mark, DOWN), FadeIn(value), run_time=0.6)
            self.add(bar)
            self.play(tracker.animate.set_value(result), run_time=1.4, rate_func=smooth)
            self.play(FadeIn(delta, shift=RIGHT * 0.15), run_time=0.4, rate_func=linear)

        note = Text("Illustrative values · Fintech AI Toolbox · Research · Engineering · Evidence",
                    font=FONT, weight=LIGHT, color=MUTED).scale(0.28).to_corner(DOWN + LEFT, buff=0.5)
        self.play(FadeIn(note), run_time=0.6)
        self.wait(1.5)
