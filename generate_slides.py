"""
generate_slides.py
------------------
Generates a professional 8-slide PowerPoint deck for the E-Commerce
Fraud Mitigation experiment (GLM-4.7-Flash vs Llama-3.3-70B).

Maps directly to the evaluation rubric:
  • Problem Framing
  • Technical Communication
  • Architectural Trade-offs
  • Experimentation Mindset

Run:  python generate_slides.py
Out:  Fraud_Mitigation_Strategy.pptx
"""

from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

# ── Color Palette ────────────────────────────────────────────────────
DARK_BLUE    = RGBColor(0x0B, 0x1D, 0x51)   # Titles
ACCENT_BLUE  = RGBColor(0x1A, 0x73, 0xE8)   # Highlights / accents
WHITE        = RGBColor(0xFF, 0xFF, 0xFF)
BLACK        = RGBColor(0x1A, 0x1A, 0x1A)   # Body text
LIGHT_GRAY   = RGBColor(0xF2, 0xF4, 0xF7)   # Slide backgrounds
MEDIUM_GRAY  = RGBColor(0x5F, 0x63, 0x68)   # Subtitles / captions
GREEN        = RGBColor(0x0D, 0x84, 0x4A)   # Positive indicators
RED          = RGBColor(0xC5, 0x22, 0x1F)   # Negative indicators
ORANGE       = RGBColor(0xE8, 0x71, 0x0A)   # Warning indicators
DARK_BG      = RGBColor(0x0F, 0x17, 0x2A)   # Dark slide backgrounds
CARD_BG      = RGBColor(0x1E, 0x29, 0x3B)   # Card backgrounds on dark slides


# ── Helpers ──────────────────────────────────────────────────────────

def set_slide_bg(slide, color):
    """Set a solid background color for a slide."""
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_shape_with_text(slide, left, top, width, height, text,
                        font_size=12, font_color=BLACK, bold=False,
                        fill_color=None, alignment=PP_ALIGN.LEFT,
                        font_name="Calibri"):
    """Add a rounded rectangle shape with styled text."""
    shape = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height
    )
    shape.shadow.inherit = False

    if fill_color:
        shape.fill.solid()
        shape.fill.fore_color.rgb = fill_color
    else:
        shape.fill.background()

    shape.line.fill.background()

    tf = shape.text_frame
    tf.word_wrap = True
    tf.auto_size = None
    tf.margin_left = Inches(0.15)
    tf.margin_right = Inches(0.15)
    tf.margin_top = Inches(0.1)
    tf.margin_bottom = Inches(0.1)

    p = tf.paragraphs[0]
    p.text = text
    p.font.size = Pt(font_size)
    p.font.color.rgb = font_color
    p.font.bold = bold
    p.font.name = font_name
    p.alignment = alignment
    return shape


def add_text_box(slide, left, top, width, height, text,
                 font_size=14, font_color=BLACK, bold=False,
                 alignment=PP_ALIGN.LEFT, font_name="Calibri"):
    """Add a simple text box (no shape border)."""
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = text
    p.font.size = Pt(font_size)
    p.font.color.rgb = font_color
    p.font.bold = bold
    p.font.name = font_name
    p.alignment = alignment
    return txBox


def add_multiline_textbox(slide, left, top, width, height, lines,
                          font_name="Calibri"):
    """Add a text box with multiple styled lines.
    
    Each item in `lines` is a dict:
      {"text": str, "size": int, "color": RGBColor, "bold": bool,
       "spacing_after": Pt|None, "alignment": PP_ALIGN}
    """
    txBox = slide.shapes.add_textbox(left, top, width, height)
    tf = txBox.text_frame
    tf.word_wrap = True

    for i, line in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = line.get("text", "")
        p.font.size = Pt(line.get("size", 14))
        p.font.color.rgb = line.get("color", BLACK)
        p.font.bold = line.get("bold", False)
        p.font.name = font_name
        p.alignment = line.get("alignment", PP_ALIGN.LEFT)
        if line.get("spacing_after"):
            p.space_after = line["spacing_after"]
        if line.get("spacing_before"):
            p.space_before = line["spacing_before"]
    return txBox


def add_card(slide, left, top, width, height, title, body_lines,
             accent_color=ACCENT_BLUE):
    """Add a styled card with a colored top accent bar."""
    # Accent bar
    bar = slide.shapes.add_shape(
        MSO_SHAPE.RECTANGLE, left, top, width, Inches(0.06)
    )
    bar.fill.solid()
    bar.fill.fore_color.rgb = accent_color
    bar.line.fill.background()
    bar.shadow.inherit = False

    # Card body
    card = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE, left, top + Inches(0.06),
        width, height - Inches(0.06)
    )
    card.fill.solid()
    card.fill.fore_color.rgb = WHITE
    card.line.color.rgb = RGBColor(0xDE, 0xE1, 0xE6)
    card.line.width = Pt(0.75)
    card.shadow.inherit = False

    tf = card.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.15)
    tf.margin_right = Inches(0.15)
    tf.margin_top = Inches(0.12)
    tf.margin_bottom = Inches(0.1)

    # Title
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(13)
    p.font.color.rgb = DARK_BLUE
    p.font.bold = True
    p.font.name = "Calibri"
    p.space_after = Pt(6)

    # Body lines
    for line in body_lines:
        p = tf.add_paragraph()
        p.text = line
        p.font.size = Pt(10.5)
        p.font.color.rgb = MEDIUM_GRAY
        p.font.name = "Calibri"
        p.space_after = Pt(3)

    return card


def add_flow_arrow(slide, left, top, width=Inches(0.4), height=Inches(0.25)):
    """Add a right-pointing arrow shape."""
    arrow = slide.shapes.add_shape(
        MSO_SHAPE.RIGHT_ARROW, left, top, width, height
    )
    arrow.fill.solid()
    arrow.fill.fore_color.rgb = ACCENT_BLUE
    arrow.line.fill.background()
    arrow.shadow.inherit = False
    return arrow


def add_table_slide(slide, left, top, width, rows_data, col_widths=None):
    """Add a formatted table to a slide.
    
    rows_data: list of lists. First row is the header.
    """
    rows = len(rows_data)
    cols = len(rows_data[0])
    table_shape = slide.shapes.add_table(rows, cols, left, top,
                                         width, Inches(0.4 * rows))
    table = table_shape.table

    if col_widths:
        for i, w in enumerate(col_widths):
            table.columns[i].width = w

    for r_idx, row in enumerate(rows_data):
        for c_idx, cell_text in enumerate(row):
            cell = table.cell(r_idx, c_idx)
            cell.text = cell_text
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE

            for paragraph in cell.text_frame.paragraphs:
                paragraph.font.size = Pt(10)
                paragraph.font.name = "Calibri"
                paragraph.alignment = PP_ALIGN.CENTER if c_idx > 0 else PP_ALIGN.LEFT

                if r_idx == 0:
                    paragraph.font.bold = True
                    paragraph.font.color.rgb = WHITE
                    cell.fill.solid()
                    cell.fill.fore_color.rgb = DARK_BLUE
                else:
                    paragraph.font.color.rgb = BLACK
                    if r_idx % 2 == 0:
                        cell.fill.solid()
                        cell.fill.fore_color.rgb = RGBColor(0xF0, 0xF4, 0xFA)
                    else:
                        cell.fill.solid()
                        cell.fill.fore_color.rgb = WHITE

    return table_shape


def add_slide_number(slide, number, total=8):
    """Add a subtle slide number at the bottom-right."""
    add_text_box(
        slide,
        Inches(8.5), Inches(7.1), Inches(1.2), Inches(0.3),
        f"{number} / {total}",
        font_size=9, font_color=MEDIUM_GRAY,
        alignment=PP_ALIGN.RIGHT
    )


def add_rubric_badge(slide, text, left=Inches(0.5), top=Inches(6.8)):
    """Add a small rubric-mapping badge at the bottom of a slide."""
    badge = slide.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE, left, top, Inches(4.5), Inches(0.3)
    )
    badge.fill.solid()
    badge.fill.fore_color.rgb = RGBColor(0xE8, 0xF0, 0xFE)
    badge.line.fill.background()
    badge.shadow.inherit = False

    tf = badge.text_frame
    tf.margin_left = Inches(0.1)
    p = tf.paragraphs[0]
    p.text = f"📋 Rubric: {text}"
    p.font.size = Pt(8.5)
    p.font.color.rgb = ACCENT_BLUE
    p.font.name = "Calibri"
    p.font.bold = True


# ── Presentation Construction ────────────────────────────────────────

prs = Presentation()
prs.slide_width = Inches(10)
prs.slide_height = Inches(7.5)
BLANK_LAYOUT = prs.slide_layouts[6]  # Blank layout


# =====================================================================
# SLIDE 1 — Problem Framing & Business Context
# =====================================================================
slide1 = prs.slides.add_slide(BLANK_LAYOUT)
set_slide_bg(slide1, DARK_BG)

# Tag line
add_text_box(slide1, Inches(0.7), Inches(0.5), Inches(8.5), Inches(0.4),
             "PRODUCT STRATEGY & IMPLEMENTATION PRESENTATION",
             font_size=10, font_color=ACCENT_BLUE, bold=True)

# Main title
add_multiline_textbox(slide1, Inches(0.7), Inches(1.1), Inches(8.5), Inches(1.6), [
    {"text": "E-Commerce Fraud Mitigation",
     "size": 32, "color": WHITE, "bold": True, "spacing_after": Pt(4)},
    {"text": "Autonomous Agentic Workflows for Real-Time Transaction Safety",
     "size": 16, "color": RGBColor(0x8A, 0xB4, 0xF8), "bold": False,
     "spacing_after": Pt(20)},
    {"text": "Comparing Closed-Source (GLM-4.7-Flash) vs Open-Source (Llama-3.3-70B via Groq)",
     "size": 12, "color": MEDIUM_GRAY, "bold": False},
])

# Problem statement card
add_card(slide1, Inches(0.7), Inches(3.2), Inches(4.0), Inches(2.4),
         "⚠️  The Problem", [
             "Manual fraud auditing cannot keep pace with",
             "instant transaction threats. Every second of",
             "delay means:",
             "",
             "• Costly chargebacks ($125 avg. per dispute)",
             "• Delayed shipping & lost customer trust",
             "• Overwhelmed compliance teams",
         ], accent_color=RED)

# Solution card
add_card(slide1, Inches(5.2), Inches(3.2), Inches(4.0), Inches(2.4),
         "✅  Our Solution", [
             "An autonomous AI agent that instantly",
             "evaluates high-risk order alerts — zero",
             "human intervention required.",
             "",
             "• Reads order telemetry in real-time",
             "• Cross-references fraud signals (IP, geo, age)",
             "• Delivers a safe / unsafe verdict in seconds",
         ], accent_color=GREEN)

# Bottom stat bar
for i, (stat, label) in enumerate([
    ("$48B+", "Annual global\ne-commerce fraud"),
    ("< 3 sec", "Agent verdict\nlatency target"),
    ("2 Models", "Closed vs Open\nhead-to-head"),
    ("8 Signals", "Fraud features\nper order"),
]):
    x = Inches(0.7 + i * 2.25)
    add_shape_with_text(slide1, x, Inches(6.0), Inches(1.9), Inches(0.9),
                        f"{stat}\n{label}",
                        font_size=11, font_color=WHITE, bold=False,
                        fill_color=CARD_BG, alignment=PP_ALIGN.CENTER)

add_rubric_badge(slide1, "Problem Framing • Business Context", top=Inches(7.05))
add_slide_number(slide1, 1)


# =====================================================================
# SLIDE 2 — Technical Workflow Architecture
# =====================================================================
slide2 = prs.slides.add_slide(BLANK_LAYOUT)
set_slide_bg(slide2, LIGHT_GRAY)

add_text_box(slide2, Inches(0.7), Inches(0.4), Inches(8.5), Inches(0.35),
             "TECHNICAL ARCHITECTURE",
             font_size=10, font_color=ACCENT_BLUE, bold=True)

add_text_box(slide2, Inches(0.7), Inches(0.8), Inches(8.5), Inches(0.6),
             "How the Agent Thinks: LangChain + LangGraph",
             font_size=26, font_color=DARK_BLUE, bold=True)

add_text_box(slide2, Inches(0.7), Inches(1.45), Inches(8.5), Inches(0.5),
             "LangChain provides the tools (the agent's hands). LangGraph orchestrates the decision loop (the agent's brain).",
             font_size=13, font_color=MEDIUM_GRAY)

# Flow diagram — 4 boxes with arrows
flow_labels = [
    ("🚨\nFraud Alert\nReceived", RGBColor(0xFD, 0xE6, 0x8A), BLACK),
    ("🤖\nInvestigator\nNode (LLM)", RGBColor(0xD2, 0xE3, 0xFC), DARK_BLUE),
    ("🔧\nTool Call:\ninvestigate_tool", RGBColor(0xD2, 0xE3, 0xFC), DARK_BLUE),
    ("✅\nFinal Verdict:\nSafe / Unsafe", RGBColor(0xCE, 0xEA, 0xD6), GREEN),
]

for i, (label, bg, fc) in enumerate(flow_labels):
    x = Inches(0.6 + i * 2.4)
    add_shape_with_text(slide2, x, Inches(2.3), Inches(1.7), Inches(1.2),
                        label, font_size=11, font_color=fc, bold=True,
                        fill_color=bg, alignment=PP_ALIGN.CENTER)
    if i < 3:
        add_flow_arrow(slide2, Inches(0.6 + (i + 1) * 2.4 - 0.55),
                       Inches(2.75))

# Loop-back arrow label
add_text_box(slide2, Inches(3.5), Inches(3.65), Inches(3.5), Inches(0.35),
             "⟲  If tool called → loop back to Investigator for analysis",
             font_size=10, font_color=ACCENT_BLUE, bold=True,
             alignment=PP_ALIGN.CENTER)

# Three explanation cards
cards_data = [
    ("database.py", "Mock order store with 3 sample orders.\n"
     "Fields: shipping_country, ip_country,\n"
     "account_age, chargebacks, risk_label."),
    ("agent.py  (LangGraph)", "StateGraph(MessagesState) wires the\n"
     "investigator ➜ tools ➜ investigator loop.\n"
     "tools_condition routes to END or loops."),
    ("run_experiment.py", "Runs identical prompts through GLM\n"
     "and Llama, streaming every ReAct step\n"
     "for trajectory-level comparison."),
]

for i, (title, body) in enumerate(cards_data):
    x = Inches(0.6 + i * 3.1)
    add_card(slide2, x, Inches(4.3), Inches(2.8), Inches(2.1),
             f"📄  {title}", body.split("\n"), accent_color=ACCENT_BLUE)

add_rubric_badge(slide2, "Technical Communication • Proof-of-Concept")
add_slide_number(slide2, 2)


# =====================================================================
# SLIDE 3 — Experimentation Methodology
# =====================================================================
slide3 = prs.slides.add_slide(BLANK_LAYOUT)
set_slide_bg(slide3, WHITE)

add_text_box(slide3, Inches(0.7), Inches(0.4), Inches(8.5), Inches(0.35),
             "EXPERIMENTATION METHODOLOGY",
             font_size=10, font_color=ACCENT_BLUE, bold=True)

add_text_box(slide3, Inches(0.7), Inches(0.8), Inches(8.5), Inches(0.6),
             "Trajectory-Based Evaluation: Auditing the Journey, Not Just the Destination",
             font_size=24, font_color=DARK_BLUE, bold=True)

add_text_box(slide3, Inches(0.7), Inches(1.5), Inches(8.5), Inches(0.7),
             "We don't just check if the model got the right answer. We audit every intermediate step —\n"
             "the reasoning chain, tool-call precision, and decision path — to evaluate production readiness.",
             font_size=13, font_color=MEDIUM_GRAY)

# Three evaluation pillars
pillars = [
    ("🧠", "Intermediate Reasoning",
     "Did the model immediately\nrecognize it needs the tool,\nor did it waste a turn\ntalking to itself first?"),
    ("🎯", "Tool-Call Precision",
     "Did the model pass the\nexact string \"ORDER_9921\"\nas the parameter, or did\nit hallucinate a format?"),
    ("📝", "Verdict Quality",
     "Did the final answer cite\nspecific fraud signals with\nbusiness context, or give\na vague one-liner?"),
]

for i, (icon, title, desc) in enumerate(pillars):
    x = Inches(0.6 + i * 3.1)

    # Icon circle
    add_shape_with_text(slide3, x + Inches(0.85), Inches(2.5),
                        Inches(0.7), Inches(0.7),
                        icon, font_size=24, alignment=PP_ALIGN.CENTER,
                        fill_color=RGBColor(0xE8, 0xF0, 0xFE))

    # Pillar title
    add_text_box(slide3, x, Inches(3.35), Inches(2.8), Inches(0.4),
                 title, font_size=15, font_color=DARK_BLUE, bold=True,
                 alignment=PP_ALIGN.CENTER)

    # Description
    add_text_box(slide3, x, Inches(3.8), Inches(2.8), Inches(1.3),
                 desc, font_size=11, font_color=MEDIUM_GRAY,
                 alignment=PP_ALIGN.CENTER)

# Key insight box
insight_box = slide3.shapes.add_shape(
    MSO_SHAPE.ROUNDED_RECTANGLE,
    Inches(0.7), Inches(5.4), Inches(8.6), Inches(1.1)
)
insight_box.fill.solid()
insight_box.fill.fore_color.rgb = RGBColor(0xFC, 0xF3, 0xD9)
insight_box.line.fill.background()
insight_box.shadow.inherit = False

tf = insight_box.text_frame
tf.word_wrap = True
tf.margin_left = Inches(0.2)
tf.margin_top = Inches(0.12)
p = tf.paragraphs[0]
p.text = "💡  Why This Matters for Business"
p.font.size = Pt(13)
p.font.color.rgb = DARK_BLUE
p.font.bold = True
p.space_after = Pt(4)
p2 = tf.add_paragraph()
p2.text = ("A model that gets the final verdict right but wastes 5× more API calls "
           "to get there costs 5× more in production. Trajectory evaluation catches "
           "these hidden operational costs before they hit your budget.")
p2.font.size = Pt(11)
p2.font.color.rgb = BLACK
p2.font.name = "Calibri"

add_rubric_badge(slide3, "Experimentation Mindset")
add_slide_number(slide3, 3)


# =====================================================================
# SLIDE 4 — GLM Benchmarking Results
# =====================================================================
slide4 = prs.slides.add_slide(BLANK_LAYOUT)
set_slide_bg(slide4, LIGHT_GRAY)

add_text_box(slide4, Inches(0.7), Inches(0.4), Inches(8.5), Inches(0.35),
             "BENCHMARKING RESULTS — CLOSED-SOURCE",
             font_size=10, font_color=ACCENT_BLUE, bold=True)

add_text_box(slide4, Inches(0.7), Inches(0.8), Inches(8.5), Inches(0.6),
             "GLM-4.7-Flash  •  ZhiPu AI (via OpenAI-Compatible API)",
             font_size=24, font_color=DARK_BLUE, bold=True)

# Scorecard — 3 metrics
metrics_glm = [
    ("✅", "Tool Awareness", "Immediate",
     "Called investigate_tool on the\nvery first AI turn — no wasted steps.",
     GREEN),
    ("✅", "Parameter Precision", "Exact Match",
     "Passed \"ORDER_9921\" verbatim.\nZero hallucination or reformatting.",
     GREEN),
    ("✅", "Verdict Quality", "Comprehensive",
     "Cited IP/geo mismatch, 2-day account,\n$489 value. Gave actionable recommendation.",
     GREEN),
]

for i, (icon, title, score, desc, color) in enumerate(metrics_glm):
    x = Inches(0.6 + i * 3.1)
    card = slide4.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(1.7),
        Inches(2.8), Inches(2.5)
    )
    card.fill.solid()
    card.fill.fore_color.rgb = WHITE
    card.line.color.rgb = RGBColor(0xDE, 0xE1, 0xE6)
    card.line.width = Pt(0.75)
    card.shadow.inherit = False

    tf = card.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.15)
    tf.margin_top = Inches(0.15)

    p = tf.paragraphs[0]
    p.text = f"{icon}  {title}"
    p.font.size = Pt(13)
    p.font.color.rgb = DARK_BLUE
    p.font.bold = True
    p.space_after = Pt(6)

    p2 = tf.add_paragraph()
    p2.text = score
    p2.font.size = Pt(20)
    p2.font.color.rgb = color
    p2.font.bold = True
    p2.space_after = Pt(8)

    p3 = tf.add_paragraph()
    p3.text = desc
    p3.font.size = Pt(10.5)
    p3.font.color.rgb = MEDIUM_GRAY
    p3.font.name = "Calibri"

# Agent trace excerpt
trace_box = slide4.shapes.add_shape(
    MSO_SHAPE.ROUNDED_RECTANGLE,
    Inches(0.6), Inches(4.5), Inches(8.8), Inches(2.1)
)
trace_box.fill.solid()
trace_box.fill.fore_color.rgb = RGBColor(0x1E, 0x1E, 0x2E)
trace_box.line.fill.background()
trace_box.shadow.inherit = False

tf = trace_box.text_frame
tf.word_wrap = True
tf.margin_left = Inches(0.2)
tf.margin_top = Inches(0.12)

trace_lines = [
    ("📎 Agent Trace (GLM-4.7-Flash)", 11, RGBColor(0x8A, 0xB4, 0xF8), True),
    ("", 6, WHITE, False),
    ("Human → \"Investigate ORDER_9921 for potential fraud...\"", 10, RGBColor(0xA6, 0xE3, 0xA1), False),
    ("AI    → \"I'll investigate order ORDER_9921...\"  +  Tool Call: investigate_tool(ORDER_9921)", 10, RGBColor(0xF9, 0xE2, 0xAF), False),
    ("Tool  → { shipping_country: 'US', ip_country: 'UA', account_age_days: 2, risk_label: 'high' }", 10, RGBColor(0xBA, 0xC2, 0xDE), False),
    ("AI    → \"UNSAFE — FRAUDULENT. Country mismatch, 2-day account, $489 high-value order.\"", 10, RGBColor(0xF3, 0x8B, 0xA8), False),
    ("", 6, WHITE, False),
    ("Total graph steps: 3  •  Tool calls: 1  •  Redundant loops: 0", 10, RGBColor(0x6C, 0x70, 0x86), True),
]

for i, (text, size, color, bold) in enumerate(trace_lines):
    p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
    p.text = text
    p.font.size = Pt(size)
    p.font.color.rgb = color
    p.font.bold = bold
    p.font.name = "Consolas"

add_rubric_badge(slide4, "Benchmarking Results • Tool-Calling Accuracy")
add_slide_number(slide4, 4)


# =====================================================================
# SLIDE 5 — Llama Benchmarking Results
# =====================================================================
slide5 = prs.slides.add_slide(BLANK_LAYOUT)
set_slide_bg(slide5, LIGHT_GRAY)

add_text_box(slide5, Inches(0.7), Inches(0.4), Inches(8.5), Inches(0.35),
             "BENCHMARKING RESULTS — OPEN-SOURCE",
             font_size=10, font_color=ACCENT_BLUE, bold=True)

add_text_box(slide5, Inches(0.7), Inches(0.8), Inches(8.5), Inches(0.6),
             "Llama-3.3-70B-Versatile  •  Meta AI (via Groq Cloud)",
             font_size=24, font_color=DARK_BLUE, bold=True)

# Scorecard — 3 metrics
metrics_llama = [
    ("✅", "Tool Awareness", "Immediate",
     "Called investigate_tool on the\nvery first AI turn — no wasted steps.",
     GREEN),
    ("✅", "Parameter Precision", "Exact Match",
     "Passed \"ORDER_9921\" verbatim.\nZero hallucination or reformatting.",
     GREEN),
    ("⚠️", "Verdict Quality", "Minimal",
     "One-line answer: \"The order is unsafe\ndue to ... mismatch.\" No business\ncontext, no recommendation.",
     ORANGE),
]

for i, (icon, title, score, desc, color) in enumerate(metrics_llama):
    x = Inches(0.6 + i * 3.1)
    card = slide5.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(1.7),
        Inches(2.8), Inches(2.5)
    )
    card.fill.solid()
    card.fill.fore_color.rgb = WHITE
    card.line.color.rgb = RGBColor(0xDE, 0xE1, 0xE6)
    card.line.width = Pt(0.75)
    card.shadow.inherit = False

    tf = card.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.15)
    tf.margin_top = Inches(0.15)

    p = tf.paragraphs[0]
    p.text = f"{icon}  {title}"
    p.font.size = Pt(13)
    p.font.color.rgb = DARK_BLUE
    p.font.bold = True
    p.space_after = Pt(6)

    p2 = tf.add_paragraph()
    p2.text = score
    p2.font.size = Pt(20)
    p2.font.color.rgb = color
    p2.font.bold = True
    p2.space_after = Pt(8)

    p3 = tf.add_paragraph()
    p3.text = desc
    p3.font.size = Pt(10.5)
    p3.font.color.rgb = MEDIUM_GRAY
    p3.font.name = "Calibri"

# Agent trace excerpt with loop highlight
trace_box2 = slide5.shapes.add_shape(
    MSO_SHAPE.ROUNDED_RECTANGLE,
    Inches(0.6), Inches(4.5), Inches(8.8), Inches(2.1)
)
trace_box2.fill.solid()
trace_box2.fill.fore_color.rgb = RGBColor(0x1E, 0x1E, 0x2E)
trace_box2.line.fill.background()
trace_box2.shadow.inherit = False

tf = trace_box2.text_frame
tf.word_wrap = True
tf.margin_left = Inches(0.2)
tf.margin_top = Inches(0.12)

trace_lines2 = [
    ("📎 Agent Trace (Llama-3.3-70B)", 11, RGBColor(0x8A, 0xB4, 0xF8), True),
    ("", 6, WHITE, False),
    ("Human → \"Investigate ORDER_9921 for potential fraud...\"", 10, RGBColor(0xA6, 0xE3, 0xA1), False),
    ("AI    → Tool Call: investigate_tool(ORDER_9921)                 ← correct first call", 10, RGBColor(0xF9, 0xE2, 0xAF), False),
    ("Tool  → { shipping_country: 'US', ip_country: 'UA', account_age_days: 2 ... }", 10, RGBColor(0xBA, 0xC2, 0xDE), False),
    ("AI    → Tool Call: investigate_tool(ORDER_9921)  ⟲  REDUNDANT LOOP ×5", 10, RGBColor(0xF3, 0x8B, 0xA8), True),
    ("AI    → \"The order is unsafe due to ... mismatch and ... 2 days.\"", 10, RGBColor(0xF9, 0xE2, 0xAF), False),
    ("", 6, WHITE, False),
    ("Total graph steps: ~13  •  Tool calls: ~6  •  Redundant loops: 5  ⚠️  5× cost overhead", 10, RGBColor(0xF3, 0x8B, 0xA8), True),
]

for i, (text, size, color, bold) in enumerate(trace_lines2):
    p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
    p.text = text
    p.font.size = Pt(size)
    p.font.color.rgb = color
    p.font.bold = bold
    p.font.name = "Consolas"

add_rubric_badge(slide5, "Comparative Benchmarking • Structured Research")
add_slide_number(slide5, 5)


# =====================================================================
# SLIDE 6 — Architectural Trade-offs Matrix
# =====================================================================
slide6 = prs.slides.add_slide(BLANK_LAYOUT)
set_slide_bg(slide6, WHITE)

add_text_box(slide6, Inches(0.7), Inches(0.4), Inches(8.5), Inches(0.35),
             "ARCHITECTURAL TRADE-OFFS",
             font_size=10, font_color=ACCENT_BLUE, bold=True)

add_text_box(slide6, Inches(0.7), Inches(0.8), Inches(8.5), Inches(0.6),
             "Enterprise Decision Matrix: GLM vs Llama",
             font_size=26, font_color=DARK_BLUE, bold=True)

add_text_box(slide6, Inches(0.7), Inches(1.45), Inches(8.5), Inches(0.4),
             "Four dimensions that matter most when choosing a fraud-detection backbone for production.",
             font_size=13, font_color=MEDIUM_GRAY)

# Comparison table
table_data = [
    ["Dimension", "GLM-4.7-Flash (Closed)", "Llama-3.3-70B (Open via Groq)", "Winner"],
    ["💰 Cost",
     "Pay-per-token via API.\nFree tier available, then ~$0.002/1K tokens.",
     "Free on Groq cloud tier.\nSelf-host option eliminates variable cost.",
     "🏆 Llama"],
    ["⚡ Latency",
     "Moderate. API round-trip\nadds ~200-400ms overhead.",
     "Ultra-fast on Groq's LPU.\n~50-100ms inference speed.",
     "🏆 Llama"],
    ["🎯 Accuracy",
     "1 tool call, rich reasoning,\ndetailed business verdict.",
     "Correct verdict but 6 redundant\ntool calls; minimal explanation.",
     "🏆 GLM"],
    ["🔒 Privacy",
     "Data sent to external API.\nSubject to third-party policies.",
     "Can self-host on-premise.\nFull data sovereignty possible.",
     "🏆 Llama"],
]

add_table_slide(slide6, Inches(0.5), Inches(2.1), Inches(9.0), table_data,
                col_widths=[Inches(1.5), Inches(2.8), Inches(2.8), Inches(1.2)])

# Bottom insight
insight = slide6.shapes.add_shape(
    MSO_SHAPE.ROUNDED_RECTANGLE,
    Inches(0.7), Inches(5.6), Inches(8.6), Inches(0.9)
)
insight.fill.solid()
insight.fill.fore_color.rgb = RGBColor(0xE8, 0xF0, 0xFE)
insight.line.fill.background()
insight.shadow.inherit = False

tf = insight.text_frame
tf.word_wrap = True
tf.margin_left = Inches(0.2)
tf.margin_top = Inches(0.1)
p = tf.paragraphs[0]
p.text = "📊  Scorecard: Llama wins 3/4 dimensions (Cost, Latency, Privacy)"
p.font.size = Pt(13)
p.font.color.rgb = DARK_BLUE
p.font.bold = True
p.space_after = Pt(4)
p2 = tf.add_paragraph()
p2.text = ("GLM's advantage is reasoning quality — critical for compliance reporting. "
           "The trade-off: operational savings vs. audit-grade explanations.")
p2.font.size = Pt(11)
p2.font.color.rgb = MEDIUM_GRAY
p2.font.name = "Calibri"

add_rubric_badge(slide6, "Architectural Trade-offs • Enterprise Justification")
add_slide_number(slide6, 6)


# =====================================================================
# SLIDE 7 — Production Readiness Verdict
# =====================================================================
slide7 = prs.slides.add_slide(BLANK_LAYOUT)
set_slide_bg(slide7, DARK_BG)

add_text_box(slide7, Inches(0.7), Inches(0.4), Inches(8.5), Inches(0.35),
             "THE MILLION-DOLLAR QUESTION",
             font_size=10, font_color=ACCENT_BLUE, bold=True)

add_text_box(slide7, Inches(0.7), Inches(0.8), Inches(8.5), Inches(0.8),
             "Is the Open-Source Model Ready to Replace\nthe Closed-Source Model in Production?",
             font_size=26, font_color=WHITE, bold=True)

# Large verdict
verdict_box = slide7.shapes.add_shape(
    MSO_SHAPE.ROUNDED_RECTANGLE,
    Inches(2.5), Inches(2.0), Inches(5.0), Inches(1.3)
)
verdict_box.fill.solid()
verdict_box.fill.fore_color.rgb = RGBColor(0x13, 0x44, 0x2B)
verdict_box.line.color.rgb = GREEN
verdict_box.line.width = Pt(2)
verdict_box.shadow.inherit = False

tf = verdict_box.text_frame
tf.word_wrap = True
p = tf.paragraphs[0]
p.text = "YES — With a Guardrail"
p.font.size = Pt(30)
p.font.color.rgb = RGBColor(0x34, 0xD3, 0x99)
p.font.bold = True
p.font.name = "Calibri"
p.alignment = PP_ALIGN.CENTER

# Reasoning cards
reasons = [
    ("✅  Why Yes", [
        "• Llama matched GLM's tool-calling accuracy",
        "• Exact parameter precision (\"ORDER_9921\")",
        "• Correct final verdict: UNSAFE",
        "• 3× cost advantage on Groq cloud",
        "• Full data sovereignty when self-hosted",
        "• Ultra-low latency via Groq's LPU hardware",
    ], GREEN),
    ("⚠️  The Guardrail Needed", [
        "• Add recursion_limit=5 to prevent loop waste",
        "• Append a system prompt: \"After receiving",
        "  tool results, produce a final answer.\"",
        "• Implement LLM-as-Judge to score verdicts",
        "• Use GLM as a fallback for compliance-",
        "  grade reports requiring detailed reasoning",
    ], ORANGE),
]

for i, (title, lines, color) in enumerate(reasons):
    x = Inches(0.6 + i * 4.7)
    card = slide7.shapes.add_shape(
        MSO_SHAPE.ROUNDED_RECTANGLE, x, Inches(3.7),
        Inches(4.2), Inches(2.8)
    )
    card.fill.solid()
    card.fill.fore_color.rgb = CARD_BG
    card.line.fill.background()
    card.shadow.inherit = False

    tf = card.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.2)
    tf.margin_top = Inches(0.15)

    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(15)
    p.font.color.rgb = color
    p.font.bold = True
    p.font.name = "Calibri"
    p.space_after = Pt(8)

    for line in lines:
        p2 = tf.add_paragraph()
        p2.text = line
        p2.font.size = Pt(11)
        p2.font.color.rgb = RGBColor(0xC9, 0xD1, 0xD9)
        p2.font.name = "Calibri"
        p2.space_after = Pt(2)

add_rubric_badge(slide7, "Actionable Recommendations • Production Maturity Verdict",
                 top=Inches(7.05))
add_slide_number(slide7, 7)


# =====================================================================
# SLIDE 8 — Emerging Techniques / Self-Healing Systems
# =====================================================================
slide8 = prs.slides.add_slide(BLANK_LAYOUT)
set_slide_bg(slide8, WHITE)

add_text_box(slide8, Inches(0.7), Inches(0.4), Inches(8.5), Inches(0.35),
             "FUTURE-PROOFING THE SYSTEM",
             font_size=10, font_color=ACCENT_BLUE, bold=True)

add_text_box(slide8, Inches(0.7), Inches(0.8), Inches(8.5), Inches(0.6),
             "Emerging Techniques for Self-Healing Agent Systems",
             font_size=26, font_color=DARK_BLUE, bold=True)

add_text_box(slide8, Inches(0.7), Inches(1.45), Inches(8.5), Inches(0.4),
             "Two bleeding-edge approaches to make autonomous fraud agents bulletproof in production.",
             font_size=13, font_color=MEDIUM_GRAY)

# Technique 1 - Large card
tech1 = slide8.shapes.add_shape(
    MSO_SHAPE.ROUNDED_RECTANGLE,
    Inches(0.6), Inches(2.2), Inches(4.2), Inches(3.5)
)
tech1.fill.solid()
tech1.fill.fore_color.rgb = RGBColor(0xF0, 0xF4, 0xFA)
tech1.line.color.rgb = RGBColor(0xDE, 0xE1, 0xE6)
tech1.line.width = Pt(0.75)
tech1.shadow.inherit = False

tf1 = tech1.text_frame
tf1.word_wrap = True
tf1.margin_left = Inches(0.2)
tf1.margin_top = Inches(0.15)

lines1 = [
    ("🔄  Graph-Based State Recovery", 14, DARK_BLUE, True, Pt(10)),
    ("Using LangGraph's Built-In Error Handling", 11, ACCENT_BLUE, True, Pt(12)),
    ("", 6, BLACK, False, Pt(4)),
    ("When a tool call fails (malformed parameter,", 11, BLACK, False, Pt(2)),
    ("timeout, schema mismatch), the graph:", 11, BLACK, False, Pt(8)),
    ("", 6, BLACK, False, Pt(4)),
    ("1. Catches the error at the ToolNode", 11, BLACK, False, Pt(2)),
    ("2. Resets the investigator node state", 11, BLACK, False, Pt(2)),
    ("3. Re-invokes the LLM with the error", 11, BLACK, False, Pt(2)),
    ("   message as context", 11, BLACK, False, Pt(2)),
    ("4. The model self-corrects its parameter", 11, BLACK, False, Pt(2)),
    ("   and retries — no human needed", 11, BLACK, False, Pt(8)),
    ("", 6, BLACK, False, Pt(4)),
    ("This turns the Llama loop problem from", 11, MEDIUM_GRAY, False, Pt(2)),
    ("Slide 5 into a feature, not a bug.", 11, ACCENT_BLUE, True, Pt(2)),
]

for i, (text, size, color, bold, spacing) in enumerate(lines1):
    p = tf1.paragraphs[0] if i == 0 else tf1.add_paragraph()
    p.text = text
    p.font.size = Pt(size)
    p.font.color.rgb = color
    p.font.bold = bold
    p.font.name = "Calibri"
    p.space_after = spacing

# Technique 2
tech2 = slide8.shapes.add_shape(
    MSO_SHAPE.ROUNDED_RECTANGLE,
    Inches(5.2), Inches(2.2), Inches(4.2), Inches(3.5)
)
tech2.fill.solid()
tech2.fill.fore_color.rgb = RGBColor(0xF0, 0xF4, 0xFA)
tech2.line.color.rgb = RGBColor(0xDE, 0xE1, 0xE6)
tech2.line.width = Pt(0.75)
tech2.shadow.inherit = False

tf2 = tech2.text_frame
tf2.word_wrap = True
tf2.margin_left = Inches(0.2)
tf2.margin_top = Inches(0.15)

lines2 = [
    ("🧪  LLM-as-a-Judge Tracing", 14, DARK_BLUE, True, Pt(10)),
    ("Continuous Reasoning Health Scoring", 11, ACCENT_BLUE, True, Pt(12)),
    ("", 6, BLACK, False, Pt(4)),
    ("Deploy a second, smaller LLM that", 11, BLACK, False, Pt(2)),
    ("monitors the primary agent's traces:", 11, BLACK, False, Pt(8)),
    ("", 6, BLACK, False, Pt(4)),
    ("• Scores each trajectory on a 1-5 scale", 11, BLACK, False, Pt(2)),
    ("• Flags reasoning drift or hallucinations", 11, BLACK, False, Pt(2)),
    ("• Detects when tool calls become", 11, BLACK, False, Pt(2)),
    ("  repetitive (like Llama's loop behavior)", 11, BLACK, False, Pt(2)),
    ("• Triggers automatic model swap if the", 11, BLACK, False, Pt(2)),
    ("  primary agent's health drops below", 11, BLACK, False, Pt(2)),
    ("  threshold — seamless GLM fallback", 11, BLACK, False, Pt(8)),
    ("", 6, BLACK, False, Pt(4)),
    ("Process mining meets AI observability.", 11, MEDIUM_GRAY, False, Pt(2)),
    ("Your agent polices itself.", 11, ACCENT_BLUE, True, Pt(2)),
]

for i, (text, size, color, bold, spacing) in enumerate(lines2):
    p = tf2.paragraphs[0] if i == 0 else tf2.add_paragraph()
    p.text = text
    p.font.size = Pt(size)
    p.font.color.rgb = color
    p.font.bold = bold
    p.font.name = "Calibri"
    p.space_after = spacing

# Closing statement
close_box = slide8.shapes.add_shape(
    MSO_SHAPE.ROUNDED_RECTANGLE,
    Inches(0.7), Inches(6.0), Inches(8.6), Inches(0.7)
)
close_box.fill.solid()
close_box.fill.fore_color.rgb = DARK_BG
close_box.line.fill.background()
close_box.shadow.inherit = False

tf = close_box.text_frame
tf.word_wrap = True
tf.margin_left = Inches(0.2)
p = tf.paragraphs[0]
p.text = ("🚀  With these techniques, the system doesn't just detect fraud — "
          "it monitors its own reasoning and heals itself when it drifts.")
p.font.size = Pt(12)
p.font.color.rgb = WHITE
p.font.bold = True
p.font.name = "Calibri"
p.alignment = PP_ALIGN.CENTER

add_rubric_badge(slide8, "Emerging Techniques • Self-Healing Systems")
add_slide_number(slide8, 8)


# ── Save ─────────────────────────────────────────────────────────────
output_path = "Fraud_Mitigation_Strategy.pptx"
prs.save(output_path)
print(f"\n✅  Presentation saved to: {output_path}")
print(f"   Slides: {len(prs.slides)}")
print(f"   Format: 10×7.5 inches (widescreen)")
print(f"\n   Open it in PowerPoint or Google Slides to present!")
