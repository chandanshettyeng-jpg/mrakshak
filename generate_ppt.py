import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

# -----------------------------------------------------------------------------
# PALETTE: "Warm Protective AI" Design System from Mrakshak Codebase
# -----------------------------------------------------------------------------
BG_COLOR = RGBColor(251, 248, 243)       # #FBF8F3 Warm Cream Background
WHITE = RGBColor(255, 255, 255)          # #FFFFFF Pure Card White
DARK_NAVY = RGBColor(22, 25, 66)         # #161942 Deep Slate Navy Header
PRIMARY_PURPLE = RGBColor(70, 72, 212)   # #4648D4 Mrakshak Signature Blue-Purple
ACCENT_LAVENDER = RGBColor(225, 224, 255)# #E1E0FF Lavender Card Accent
TEXT_MAIN = RGBColor(29, 27, 24)         # #1D1B18 Primary Charcoal Text
TEXT_MUTED = RGBColor(90, 87, 82)        # #5A5752 Muted Subtext
BORDER_COLOR = RGBColor(234, 229, 222)   # #EAE5DE Card Subtle Border

# Traffic-light Risk Badges
RED_BG = RGBColor(255, 218, 214)         # #FFDAD6 High Risk Badge BG
RED_TEXT = RGBColor(186, 26, 26)         # #BA1A1A High Risk Dark Red
RED_BORDER = RGBColor(248, 113, 113)     # #F87171 Red Accent Border

AMBER_BG = RGBColor(254, 243, 199)       # #FEF3C7 Caution Badge BG
AMBER_TEXT = RGBColor(180, 83, 9)        # #B45309 Caution Amber Text
AMBER_BORDER = RGBColor(251, 191, 36)    # #FBBF24 Amber Accent Border

GREEN_BG = RGBColor(220, 252, 231)       # #DCFCE7 Safe Badge BG
GREEN_TEXT = RGBColor(21, 128, 61)       # #15803D Safe Green Text
GREEN_BORDER = RGBColor(74, 222, 128)    # #4ADE80 Green Accent Border

FONT_HEADING = "Segoe UI"
FONT_BODY = "Segoe UI"

# Screenshot asset paths
SCREENSHOT_INBOX = r"C:\Users\chandan shetty s\.gemini\antigravity\brain\1187afec-98f1-4892-a36b-c9ebc2f98f7c\browser_sandbox\screenshots\step_6_shot_1.png"
SCREENSHOT_ASSISTANT = r"C:\Users\chandan shetty s\.gemini\antigravity\brain\1187afec-98f1-4892-a36b-c9ebc2f98f7c\browser_sandbox\screenshots\step_6_shot_2.png"
SCREENSHOT_REPORT = r"C:\Users\chandan shetty s\.gemini\antigravity\brain\d24bf955-80ca-4de1-a352-3576ab7d329f\browser_evidence\406249c6-5138-4437-8d7c-b1a5785800ad\final_step_4.png"

# -----------------------------------------------------------------------------
# HELPER FUNCTIONS FOR CLEAN PPT GENERATION
# -----------------------------------------------------------------------------
def create_slide_base(prs, category_tag, slide_title, slide_number):
    """Creates a slide with consistent warm background, category chip, title, and footer."""
    slide = prs.slides.add_slide(prs.slide_layouts[6]) # blank layout

    # Background canvas
    bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
    bg.fill.solid()
    bg.fill.fore_color.rgb = BG_COLOR
    bg.line.fill.background()

    # Top Category Pill
    pill = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.45), Inches(3.4), Inches(0.32))
    pill.fill.solid()
    pill.fill.fore_color.rgb = ACCENT_LAVENDER
    pill.line.fill.background()
    p_tf = pill.text_frame
    p_tf.word_wrap = False
    p = p_tf.paragraphs[0]
    p.text = category_tag.upper()
    p.font.name = FONT_HEADING
    p.font.size = Pt(9.5)
    p.font.bold = True
    p.font.color.rgb = PRIMARY_PURPLE
    p.alignment = PP_ALIGN.CENTER

    # Main Slide Title
    title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.82), Inches(11.5), Inches(0.65))
    t_tf = title_box.text_frame
    t_tf.word_wrap = True
    tp = t_tf.paragraphs[0]
    tp.text = slide_title
    tp.font.name = FONT_HEADING
    tp.font.size = Pt(22)
    tp.font.bold = True
    tp.font.color.rgb = DARK_NAVY

    # Footer subtle bar
    footer_box = slide.shapes.add_textbox(Inches(0.8), Inches(7.05), Inches(11.733), Inches(0.35))
    f_tf = footer_box.text_frame
    fp = f_tf.paragraphs[0]
    fp.text = f"Mrakshak AI • VIDYUTH 1.0 (Build with AI | Google Tools)                                                                             Slide {slide_number} of 8"
    fp.font.name = FONT_BODY
    fp.font.size = Pt(9)
    fp.font.color.rgb = TEXT_MUTED

    return slide

def add_card(slide, left, top, width, height, bg_color=WHITE, border_color=BORDER_COLOR):
    """Draws a clean rounded card container."""
    card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    card.fill.solid()
    card.fill.fore_color.rgb = bg_color
    if border_color:
        card.line.color.rgb = border_color
        card.line.width = Pt(1.2)
    else:
        card.line.fill.background()
    return card

def add_badge(slide, left, top, width, height, text, bg_color, text_color):
    """Draws a small status pill / badge."""
    badge = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
    badge.fill.solid()
    badge.fill.fore_color.rgb = bg_color
    badge.line.fill.background()
    tf = badge.text_frame
    tf.word_wrap = False
    p = tf.paragraphs[0]
    p.text = text
    p.font.name = FONT_HEADING
    p.font.size = Pt(10)
    p.font.bold = True
    p.font.color.rgb = text_color
    p.alignment = PP_ALIGN.CENTER
    return badge

# -----------------------------------------------------------------------------
# MAIN BUILD SCRIPT
# -----------------------------------------------------------------------------
def generate_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    print("Generating Mrakshak Final Hackathon Deck (8 Widescreen Slides)...")

    # =========================================================================
    # SLIDE 1: Title Slide (Hero Presentation)
    # =========================================================================
    s1 = prs.slides.add_slide(prs.slide_layouts[6])
    bg1 = s1.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
    bg1.fill.solid()
    bg1.fill.fore_color.rgb = BG_COLOR
    bg1.line.fill.background()

    # Left Container (Content & Context)
    top_badge = add_badge(s1, Inches(0.8), Inches(0.7), Inches(4.8), Inches(0.36),
                          "VIDYUTH 1.0 — BUILD WITH AI | GOOGLE TOOLS", ACCENT_LAVENDER, PRIMARY_PURPLE)

    # Brand Title
    t_box = s1.shapes.add_textbox(Inches(0.8), Inches(1.2), Inches(7.2), Inches(1.1))
    tf = t_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = "MRakshak"
    p.font.name = FONT_HEADING
    p.font.size = Pt(46)
    p.font.bold = True
    p.font.color.rgb = PRIMARY_PURPLE

    # Subtitle
    sub_box = s1.shapes.add_textbox(Inches(0.8), Inches(2.25), Inches(7.2), Inches(0.95))
    stf = sub_box.text_frame
    stf.word_wrap = True
    sp = stf.paragraphs[0]
    sp.text = "Smart AI-Powered Suspicious Message & UPI Scam Awareness Inbox"
    sp.font.name = FONT_HEADING
    sp.font.size = Pt(20)
    sp.font.bold = True
    sp.font.color.rgb = DARK_NAVY

    # Core Value Prop Description
    desc_box = s1.shapes.add_textbox(Inches(0.8), Inches(3.25), Inches(7.2), Inches(1.1))
    dtf = desc_box.text_frame
    dtf.word_wrap = True
    dp = dtf.paragraphs[0]
    dp.text = ("Protecting 1.4B Indian digital citizens from deceptive cyber fraud, lookalike bank SMS, "
               "and fake UPI collection requests through 2-Stage Gemini Intelligence and on-demand Kannada/Hindi vernacular awareness.")
    dp.font.name = FONT_BODY
    dp.font.size = Pt(13.5)
    dp.font.color.rgb = TEXT_MUTED

    # 4 Key Innovation Badges in 2x2 Grid
    p1 = add_badge(s1, Inches(0.8), Inches(4.5), Inches(3.4), Inches(0.42), "🛡️ 2-Stage Gemini Intelligence", WHITE, DARK_NAVY)
    p2 = add_badge(s1, Inches(4.4), Inches(4.5), Inches(3.4), Inches(0.42), "⚡ Sub-Second Headline Triage", WHITE, DARK_NAVY)
    p3 = add_badge(s1, Inches(0.8), Inches(5.05), Inches(3.4), Inches(0.42), "🇮🇳 English | ಕನ್ನಡ | हिन्दी Awareness", WHITE, DARK_NAVY)
    p4 = add_badge(s1, Inches(4.4), Inches(5.05), Inches(3.4), Inches(0.42), "🔍 Multimodal UPI & QR Scanner", WHITE, DARK_NAVY)

    # Compliance & Safety Banner Card at bottom left
    comp_card = add_card(s1, Inches(0.8), Inches(5.75), Inches(7.0), Inches(0.95), bg_color=WHITE, border_color=BORDER_COLOR)
    comp_box = s1.shapes.add_textbox(Inches(0.95), Inches(5.82), Inches(6.7), Inches(0.8))
    ctf = comp_box.text_frame
    ctf.word_wrap = True
    cp = ctf.paragraphs[0]
    cp.text = "⚠️ Hackathon Compliance & Responsible AI Notice:"
    cp.font.name = FONT_HEADING
    cp.font.size = Pt(10)
    cp.font.bold = True
    cp.font.color.rgb = RED_TEXT
    cp2 = ctf.add_paragraph()
    cp2.text = "Uses 100% dummy sample data • AI-assisted awareness tool, not guaranteed fraud detection."
    cp2.font.name = FONT_BODY
    cp2.font.size = Pt(10)
    cp2.font.color.rgb = TEXT_MUTED

    # Right Hero Image Mockup (Inbox Screen)
    if os.path.exists(SCREENSHOT_INBOX):
        # Card backing
        add_card(s1, Inches(8.35), Inches(0.7), Inches(4.2), Inches(6.1), bg_color=WHITE, border_color=BORDER_COLOR)
        s1.shapes.add_picture(SCREENSHOT_INBOX, Inches(8.5), Inches(0.85), width=Inches(3.9), height=Inches(5.75))

    # =========================================================================
    # SLIDE 2: Problem & Differentiation (Why Telecom SPAM Tags Fail)
    # =========================================================================
    s2 = create_slide_base(prs, "The Problem & Market Differentiation",
                           "Why Generic Telecom 'SPAM' Tags Leave Everyday Citizens Vulnerable", 2)

    # Left Column: The Problem Breakdown
    add_card(s2, Inches(0.8), Inches(1.6), Inches(4.0), Inches(5.15), bg_color=WHITE)
    prob_box = s2.shapes.add_textbox(Inches(1.0), Inches(1.75), Inches(3.6), Inches(4.8))
    ptf = prob_box.text_frame
    ptf.word_wrap = True

    h1 = ptf.paragraphs[0]
    h1.text = "The Critical Challenge in India"
    h1.font.name = FONT_HEADING
    h1.font.size = Pt(15)
    h1.font.bold = True
    h1.font.color.rgb = DARK_NAVY

    b1 = ptf.add_paragraph()
    b1.text = ("• Over ₹10,000+ Crores lost annually in India to UPI collect traps, electricity disconnection lures, and fake parcel APKs.\n\n"
               "• Cognitive Manipulation: Attackers mimic official banks (e.g. AD-SBIKYC, VK-INDPOST) with urgent 15-minute deadlines that trigger panic.\n\n"
               "• The Context Void: Current telecom solutions (Jio, Airtel, Truecaller) simply tag 'SPAM' without explaining WHY or giving safe next steps.\n\n"
               "• The Language Barrier: 85% of Indian regional users struggle with complex English warnings.")
    b1.font.name = FONT_BODY
    b1.font.size = Pt(11.5)
    b1.font.color.rgb = TEXT_MUTED

    # Right Column: Comparison Table
    table_card = add_card(s2, Inches(5.1), Inches(1.6), Inches(7.45), Inches(5.15), bg_color=WHITE)
    table_shape = s2.shapes.add_table(7, 3, Inches(5.25), Inches(1.75), Inches(7.15), Inches(4.8))
    table = table_shape.table
    table.columns[0].width = Inches(1.85)
    table.columns[1].width = Inches(2.45)
    table.columns[2].width = Inches(2.85)

    headers = ["Capability", "Telecom / Truecaller", "Mrakshak AI Inbox"]
    for i, h in enumerate(headers):
        cell = table.cell(0, i)
        cell.fill.solid()
        cell.fill.fore_color.rgb = PRIMARY_PURPLE if i == 2 else DARK_NAVY
        p = cell.text_frame.paragraphs[0]
        p.text = h
        p.font.name = FONT_HEADING
        p.font.size = Pt(11)
        p.font.bold = True
        p.font.color.rgb = WHITE
        p.alignment = PP_ALIGN.CENTER

    row_data = [
        ("Threat Analysis", "Static crowdsourced number blacklist", "2-Stage Generative Semantic Reasoning (Gemini)"),
        ("Deep 'Why' Insight", "None (Binary 'SPAM' label only)", "Forensic Red Flags + deceptive tactic breakdown"),
        ("Multimodal Scope", "Text SMS header lookup only", "Reads SMS, Screenshots, Chats & UPI QR Codes"),
        ("Vernacular Support", "English only", "Trilingual on-demand (English | ಕನ್ನಡ | हिन्दी)"),
        ("Incident Guidance", "None (user deletes message)", "Clear Safe Next Steps + 1930 / Sanchar Saathi"),
        ("Domain Quarantine", "Passive (shows missed call/SMS)", "Active persistent domain & sender shield"),
    ]

    for row_idx, data in enumerate(row_data, start=1):
        for col_idx, text in enumerate(data):
            cell = table.cell(row_idx, col_idx)
            cell.fill.solid()
            if col_idx == 2:
                cell.fill.fore_color.rgb = RGBColor(245, 245, 255) # light lavender tint
            else:
                cell.fill.fore_color.rgb = WHITE if row_idx % 2 == 0 else RGBColor(250, 248, 245)
            p = cell.text_frame.paragraphs[0]
            p.text = text
            p.font.name = FONT_BODY
            p.font.size = Pt(10)
            if col_idx == 0:
                p.font.bold = True
                p.font.color.rgb = DARK_NAVY
            elif col_idx == 2:
                p.font.bold = True
                p.font.color.rgb = PRIMARY_PURPLE
            else:
                p.font.color.rgb = TEXT_MUTED

    # =========================================================================
    # SLIDE 3: Core Innovation (2-Stage Gemini Pipeline)
    # =========================================================================
    s3 = create_slide_base(prs, "Core Innovation: 2-Stage Gemini Architecture",
                           "Optimizing Latency and Cognitive Depth: Speed Meets Forensic Precision", 3)

    # 4 Flow Steps across the slide
    card_w = Inches(2.75)
    card_h = Inches(4.3)
    card_y = Inches(1.6)

    # Card 1: Incoming Attack
    add_card(s3, Inches(0.8), card_y, card_w, card_h, bg_color=WHITE)
    add_badge(s3, Inches(0.95), Inches(1.75), Inches(2.45), Inches(0.32), "STEP 01: INTAKE", ACCENT_LAVENDER, PRIMARY_PURPLE)
    c1_box = s3.shapes.add_textbox(Inches(0.95), Inches(2.15), Inches(2.45), Inches(3.6))
    c1_tf = c1_box.text_frame
    c1_tf.word_wrap = True
    p = c1_tf.paragraphs[0]
    p.text = "Incoming Attack Simulator"
    p.font.name = FONT_HEADING
    p.font.size = Pt(13.5)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    p2 = c1_tf.add_paragraph()
    p2.text = ("• High-speed message injector simulating real-world Indian cyber scams:\n"
               "  - Fake SBI KYC (.xyz domain)\n"
               "  - UPI Cashback Refund Trap\n"
               "  - India Post Parcel Delivery (.top)\n"
               "  - Genuine Bank Alert\n"
               "• Also accepts custom SMS, chat screenshots, or suspicious URLs.")
    p2.font.name = FONT_BODY
    p2.font.size = Pt(10.5)
    p2.font.color.rgb = TEXT_MUTED

    # Card 2: Stage 1 Headline Triage
    add_card(s3, Inches(3.75), card_y, card_w, card_h, bg_color=WHITE)
    add_badge(s3, Inches(3.9), Inches(1.75), Inches(2.45), Inches(0.32), "STAGE 1: TRIAGE (<1s)", GREEN_BG, GREEN_TEXT)
    c2_box = s3.shapes.add_textbox(Inches(3.9), Inches(2.15), Inches(2.45), Inches(3.6))
    c2_tf = c2_box.text_frame
    c2_tf.word_wrap = True
    p = c2_tf.paragraphs[0]
    p.text = "gemini-3.5-flash-lite"
    p.font.name = FONT_HEADING
    p.font.size = Pt(13.5)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    p2 = c2_tf.add_paragraph()
    p2.text = ("• Sub-Second Background Triage:\n"
               "  - Fast Sender ID parsing\n"
               "  - Keyword urgency detection\n"
               "  - Domain heuristics lookup\n"
               "• Immediate Inbox Tagging:\n"
               "  - Safe (Green)\n"
               "  - Caution (Amber)\n"
               "  - High Risk (Red)\n"
               "• Prevents inbox lag before the user even clicks the message.")
    p2.font.name = FONT_BODY
    p2.font.size = Pt(10.5)
    p2.font.color.rgb = TEXT_MUTED

    # Card 3: Stage 2 Deep Awareness
    add_card(s3, Inches(6.7), card_y, card_w, card_h, bg_color=WHITE)
    add_badge(s3, Inches(6.85), Inches(1.75), Inches(2.45), Inches(0.32), "STAGE 2: FORENSICS", RED_BG, RED_TEXT)
    c3_box = s3.shapes.add_textbox(Inches(6.85), Inches(2.15), Inches(2.45), Inches(3.6))
    c3_tf = c3_box.text_frame
    c3_tf.word_wrap = True
    p = c3_tf.paragraphs[0]
    p.text = "gemini-3.8-flash"
    p.font.name = FONT_HEADING
    p.font.size = Pt(13.5)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    p2 = c3_tf.add_paragraph()
    p2.text = ("• Structured JSON Reasoning:\n"
               "  - Forensic Risk Score (0-100)\n"
               "  - Concrete Red Flags extraction\n"
               "  - Educational Scam Summary\n"
               "  - 3 Safe Next Steps\n"
               "• Multimodal Vision:\n"
               "  - Reads QR codes & UPI IDs\n"
               "  - Inspects suspicious screenshots\n"
               "• Auto-Quarantine recommendations.")
    p2.font.name = FONT_BODY
    p2.font.size = Pt(10.5)
    p2.font.color.rgb = TEXT_MUTED

    # Card 4: Vernacular & Action Guidance
    add_card(s3, Inches(9.65), card_y, card_w, card_h, bg_color=WHITE)
    add_badge(s3, Inches(9.8), Inches(1.75), Inches(2.45), Inches(0.32), "AWARENESS & DEFENSE", ACCENT_LAVENDER, PRIMARY_PURPLE)
    c4_box = s3.shapes.add_textbox(Inches(9.8), Inches(2.15), Inches(2.45), Inches(3.6))
    c4_tf = c4_box.text_frame
    c4_tf.word_wrap = True
    p = c4_tf.paragraphs[0]
    p.text = "Vernacular & Action"
    p.font.name = FONT_HEADING
    p.font.size = Pt(13.5)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    p2 = c4_tf.add_paragraph()
    p2.text = ("• Instant Trilingual Toggle:\n"
               "  - English / ಕನ್ನಡ (Kannada) / हिन्दी (Hindi)\n"
               "  - Zero latency pre-cached summaries\n"
               "• Verified Helpline Integration:\n"
               "  - National Cyber Helpline 1930\n"
               "  - DoT Sanchar Saathi Chakshu\n"
               "  - Electricity 19122 / DISCOM\n"
               "• One-click domain blocking.")
    p2.font.name = FONT_BODY
    p2.font.size = Pt(10.5)
    p2.font.color.rgb = TEXT_MUTED

    # Connecting Flow Arrow Banner
    flow_banner = add_card(s3, Inches(0.8), Inches(6.05), Inches(11.6), Inches(0.8), bg_color=DARK_NAVY, border_color=None)
    f_box = s3.shapes.add_textbox(Inches(1.0), Inches(6.12), Inches(11.2), Inches(0.65))
    ftf = f_box.text_frame
    ftf.word_wrap = True
    fp = ftf.paragraphs[0]
    fp.text = "Pipeline Synergy: Stage 1 delivers instant inbox triage (<1s) • Stage 2 provides cognitive forensic literacy & vernacular defense"
    fp.font.name = FONT_HEADING
    fp.font.size = Pt(12)
    fp.font.bold = True
    fp.font.color.rgb = WHITE
    fp.alignment = PP_ALIGN.CENTER

    # =========================================================================
    # SLIDE 4: Product Walkthrough (Built from Our Actual UI)
    # =========================================================================
    s4 = create_slide_base(prs, "Product Walkthrough & Implemented Capabilities",
                           "Real Features Built in Our Live Working Application", 4)

    # 3 Columns featuring the 3 core screens
    col_w = Inches(3.65)
    col_y = Inches(1.6)

    # Column 1: Protected Messages Inbox
    add_card(s4, Inches(0.8), col_y, col_w, Inches(5.15), bg_color=WHITE)
    add_badge(s4, Inches(0.95), Inches(1.75), Inches(3.35), Inches(0.32), "1. PROTECTED MESSAGES INBOX", ACCENT_LAVENDER, PRIMARY_PURPLE)
    if os.path.exists(SCREENSHOT_INBOX):
        s4.shapes.add_picture(SCREENSHOT_INBOX, Inches(1.15), Inches(2.15), width=Inches(2.95), height=Inches(2.65))
    c1_desc = s4.shapes.add_textbox(Inches(0.95), Inches(4.85), Inches(3.35), Inches(1.8))
    c1_tf = c1_desc.text_frame
    c1_tf.word_wrap = True
    p = c1_tf.paragraphs[0]
    p.text = "• + Simulate SMS with 4 realistic Indian scam presets\n• Active Auto-Shield counter & filter pills (All/Flagged/Safe)\n• Instant Stage 1 triage tags (High Risk / Safe)"
    p.font.name = FONT_BODY
    p.font.size = Pt(10)
    p.font.color.rgb = TEXT_MUTED

    # Column 2: Threat Analysis Forensic Report
    add_card(s4, Inches(4.8), col_y, col_w, Inches(5.15), bg_color=WHITE)
    add_badge(s4, Inches(4.95), Inches(1.75), Inches(3.35), Inches(0.32), "2. THREAT FORENSIC REPORT", RED_BG, RED_TEXT)
    if os.path.exists(SCREENSHOT_REPORT):
        s4.shapes.add_picture(SCREENSHOT_REPORT, Inches(5.0), Inches(2.15), width=Inches(3.25), height=Inches(2.65))
    c2_desc = s4.shapes.add_textbox(Inches(4.95), Inches(4.85), Inches(3.35), Inches(1.8))
    c2_tf = c2_desc.text_frame
    c2_tf.word_wrap = True
    p = c2_tf.paragraphs[0]
    p.text = "• Visual Risk Score (e.g. 82/100 High Risk)\n• Red Flags breakdown & actionable Safe Next Steps\n• English | ಕನ್ನಡ | हिन्दी language toggle\n• Direct official helpline integration (1930 / DISCOM)"
    p.font.name = FONT_BODY
    p.font.size = Pt(10)
    p.font.color.rgb = TEXT_MUTED

    # Column 3: Multimodal Scanner & Quarantine
    add_card(s4, Inches(8.8), col_y, col_w, Inches(5.15), bg_color=WHITE)
    add_badge(s4, Inches(8.95), Inches(1.75), Inches(3.35), Inches(0.32), "3. SCANNER & DOMAIN SHIELD", GREEN_BG, GREEN_TEXT)
    if os.path.exists(SCREENSHOT_ASSISTANT):
        s4.shapes.add_picture(SCREENSHOT_ASSISTANT, Inches(9.15), Inches(2.15), width=Inches(2.95), height=Inches(2.65))
    c3_desc = s4.shapes.add_textbox(Inches(8.95), Inches(4.85), Inches(3.35), Inches(1.8))
    c3_tf = c3_desc.text_frame
    c3_tf.word_wrap = True
    p = c3_tf.paragraphs[0]
    p.text = "• 5-Channel Scanner: Text, Link, Phone, Image, and UPI QR\n• Native Camera Snapping & Demo Scam QR test\n• Persistent Domain Quarantine: blocked senders are automatically intercepted and quarantined on arrival"
    p.font.name = FONT_BODY
    p.font.size = Pt(10)
    p.font.color.rgb = TEXT_MUTED

    # =========================================================================
    # SLIDE 5: 6-Hour Build Process & Google Tools Stack
    # =========================================================================
    s5 = create_slide_base(prs, "Hackathon Velocity & 100% Google Stack",
                           "From Zero to Full-Stack MVP in 6 Hours: Powered by Google Tools", 5)

    # 4 Google Tools Cards
    tool_w = Inches(2.75)
    tool_h = Inches(4.9)
    tool_y = Inches(1.6)

    # Tool 1: Google Stitch
    add_card(s5, Inches(0.8), tool_y, tool_w, tool_h, bg_color=WHITE)
    add_badge(s5, Inches(0.95), Inches(1.75), Inches(2.45), Inches(0.34), "GOOGLE STITCH", ACCENT_LAVENDER, PRIMARY_PURPLE)
    t1_box = s5.shapes.add_textbox(Inches(0.95), Inches(2.2), Inches(2.45), Inches(4.1))
    t1_tf = t1_box.text_frame
    t1_tf.word_wrap = True
    p = t1_tf.paragraphs[0]
    p.text = "Rapid UI/UX Foundation"
    p.font.name = FONT_HEADING
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    p2 = t1_tf.add_paragraph()
    p2.text = ("• Designed 3 responsive mobile screens tailored for Indian users.\n\n"
               "• Established 'Warm Protective AI' design language, lavender accents, and high-contrast traffic-light risk badges.\n\n"
               "• Exported production HTML wireframes that guided our React component breakdown.")
    p2.font.name = FONT_BODY
    p2.font.size = Pt(10)
    p2.font.color.rgb = TEXT_MUTED

    # Tool 2: Google AI Studio
    add_card(s5, Inches(3.75), tool_y, tool_w, tool_h, bg_color=WHITE)
    add_badge(s5, Inches(3.9), Inches(1.75), Inches(2.45), Inches(0.34), "GOOGLE AI STUDIO", ACCENT_LAVENDER, PRIMARY_PURPLE)
    t2_box = s5.shapes.add_textbox(Inches(3.9), Inches(2.2), Inches(2.45), Inches(4.1))
    t2_tf = t2_box.text_frame
    t2_tf.word_wrap = True
    p = t2_tf.paragraphs[0]
    p.text = "Prompt & JSON Prototyping"
    p.font.name = FONT_HEADING
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    p2 = t2_tf.add_paragraph()
    p2.text = ("• Engineered and benchmarked prompt templates against authentic Indian SMS fraud corpus.\n\n"
               "• Defined rigid Structured Output Schemas (responseSchema) to guarantee zero-hallucination JSON responses.\n\n"
               "• Calibrated model temperature (0.1) for forensic determinism.")
    p2.font.name = FONT_BODY
    p2.font.size = Pt(10)
    p2.font.color.rgb = TEXT_MUTED

    # Tool 3: Google Gemini API
    add_card(s5, Inches(6.7), tool_y, tool_w, tool_h, bg_color=WHITE)
    add_badge(s5, Inches(6.85), Inches(1.75), Inches(2.45), Inches(0.34), "GEMINI API", ACCENT_LAVENDER, PRIMARY_PURPLE)
    t3_box = s5.shapes.add_textbox(Inches(6.85), Inches(2.2), Inches(2.45), Inches(4.1))
    t3_tf = t3_box.text_frame
    t3_tf.word_wrap = True
    p = t3_tf.paragraphs[0]
    p.text = "Dual-Model Intelligence"
    p.font.name = FONT_HEADING
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    p2 = t3_tf.add_paragraph()
    p2.text = ("• gemini-3.5-flash-lite: Sub-second background triage (<1s response) for incoming SMS.\n\n"
               "• gemini-3.8-flash: Multimodal vision for suspicious QR codes and chat screenshots.\n\n"
               "• Automatic 503/429 Fallback: Resilient multi-model chain ensuring 100% uptime.")
    p2.font.name = FONT_BODY
    p2.font.size = Pt(10)
    p2.font.color.rgb = TEXT_MUTED

    # Tool 4: Google Antigravity IDE
    add_card(s5, Inches(9.65), tool_y, tool_w, tool_h, bg_color=WHITE)
    add_badge(s5, Inches(9.8), Inches(1.75), Inches(2.45), Inches(0.34), "ANTIGRAVITY IDE", ACCENT_LAVENDER, PRIMARY_PURPLE)
    t4_box = s5.shapes.add_textbox(Inches(9.8), Inches(2.2), Inches(2.45), Inches(4.1))
    t4_tf = t4_box.text_frame
    t4_tf.word_wrap = True
    p = t4_tf.paragraphs[0]
    p.text = "Full-Stack Orchestration"
    p.font.name = FONT_HEADING
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = DARK_NAVY
    p2 = t4_tf.add_paragraph()
    p2.text = ("• Engineered full Next.js 15 App Router architecture in TypeScript.\n\n"
               "• Built serverless API routes (/api/triage, /api/analyze, /api/translate).\n\n"
               "• Verified mobile responsiveness, network IP streaming, and headless browser validation.")
    p2.font.name = FONT_BODY
    p2.font.size = Pt(10)
    p2.font.color.rgb = TEXT_MUTED

    # =========================================================================
    # SLIDE 6: System Architecture & Engineering Craft
    # =========================================================================
    s6 = create_slide_base(prs, "System Architecture & Engineering Craft",
                           "End-to-End Production Architecture & Resilience Engineering", 6)

    # Left Container: Architectural Stack
    add_card(s6, Inches(0.8), Inches(1.6), Inches(5.7), Inches(5.15), bg_color=WHITE)
    arch_box = s6.shapes.add_textbox(Inches(1.0), Inches(1.75), Inches(5.3), Inches(4.8))
    atf = arch_box.text_frame
    atf.word_wrap = True

    h = atf.paragraphs[0]
    h.text = "Full-Stack System Layers"
    h.font.name = FONT_HEADING
    h.font.size = Pt(15)
    h.font.bold = True
    h.font.color.rgb = DARK_NAVY

    b = atf.add_paragraph()
    b.text = ("1. Client Layer (Next.js 15 + React 19 + Tailwind v4):\n"
              "   • Mobile-first viewport centered on desktop with Lucide UI icons.\n"
              "   • Client-side jsQR canvas engine for instant QR boundary detection.\n"
              "   • localStorage persistence for messages, scan history, and blocked domains.\n\n"
              "2. Serverless API Tier (Next.js Edge/Node runtime):\n"
              "   • POST /api/triage: Stage 1 rapid headline classifier.\n"
              "   • POST /api/analyze: Stage 2 deep multimodal reasoning engine.\n"
              "   • POST /api/translate: High-speed on-demand Kannada/Hindi localization.\n\n"
              "3. AI & Security Layer:\n"
              "   • Server-side GEMINI_API_KEY resolution (zero client-side leakage).\n"
              "   • Strict JSON Schema validation prevents malformed responses.")
    b.font.name = FONT_BODY
    b.font.size = Pt(10.5)
    b.font.color.rgb = TEXT_MUTED

    # Right Container: 3 Engineering Highlights
    add_card(s6, Inches(6.8), Inches(1.6), Inches(5.7), Inches(5.15), bg_color=WHITE)
    eng_box = s6.shapes.add_textbox(Inches(7.0), Inches(1.75), Inches(5.3), Inches(4.8))
    etf = eng_box.text_frame
    etf.word_wrap = True

    eh = etf.paragraphs[0]
    eh.text = "Key Engineering Highlights & Resilience"
    eh.font.name = FONT_HEADING
    eh.font.size = Pt(15)
    eh.font.bold = True
    eh.font.color.rgb = DARK_NAVY

    eb = etf.add_paragraph()
    eb.text = ("🛡️ Automatic High-Demand Fallback Chain:\n"
               "• Seamless failover on 503/429 spikes:\n"
               "  gemini-3.8-flash  ──►  gemini-3.5-flash-lite  ──►  gemini-3.1-flash-lite\n"
               "• Zero downtime experienced by user during hackathon traffic.\n\n"
               "⚡ Adaptive Stage 2 Routing:\n"
               "• High Risk alerts instantly prioritize forensic advice and blocking.\n"
               "• Safe alerts undergo background check with Disclaimers displayed.\n\n"
               "📷 Smart Insecure-Context Camera Fallback:\n"
               "• WebRTC streaming requires HTTPS on mobile devices.\n"
               "• App automatically falls back to native camera photo snapping (capture='environment'), allowing direct phone camera testing over local Wi-Fi.")
    eb.font.name = FONT_BODY
    eb.font.size = Pt(10.5)
    eb.font.color.rgb = TEXT_MUTED

    # =========================================================================
    # SLIDE 7: Prototype Status (Completed vs. Planned Roadmap)
    # =========================================================================
    s7 = create_slide_base(prs, "Prototype Status & Production Roadmap",
                           "Transparent Overview: Working Today vs. Planned Future Features", 7)

    # Column 1: Working Today (Green Accent)
    add_card(s7, Inches(0.8), Inches(1.6), Inches(5.65), Inches(4.5), bg_color=WHITE, border_color=GREEN_BORDER)
    add_badge(s7, Inches(1.0), Inches(1.8), Inches(5.25), Inches(0.36), "COMPLETED & WORKING TODAY IN PROTOTYPE", GREEN_BG, GREEN_TEXT)
    w_box = s7.shapes.add_textbox(Inches(1.0), Inches(2.25), Inches(5.25), Inches(3.7))
    wtf = w_box.text_frame
    wtf.word_wrap = True
    wp = wtf.paragraphs[0]
    wp.text = ("✅ 2-Stage Gemini Pipeline wired to live Gemini API.\n"
               "✅ Interactive SMS Simulator with 4 realistic Indian scam presets + custom message injector.\n"
               "✅ Sub-second Stage 1 Headline Triage with traffic-light badges.\n"
               "✅ Stage 2 Forensic Threat Report with 0-100 risk score and concrete red flags.\n"
               "✅ Instant Trilingual Switching (English | ಕನ್ನಡ | हिन्दी).\n"
               "✅ Multimodal Scanner for text, links, phone, screenshots & UPI QR.\n"
               "✅ Persistent Sender & Domain Block Shield with automatic quarantine.\n"
               "✅ Resilient 503/429 model fallback chain.")
    wp.font.name = FONT_BODY
    wp.font.size = Pt(10.5)
    wp.font.color.rgb = TEXT_MAIN

    # Column 2: Planned Roadmap (Purple Accent)
    add_card(s7, Inches(6.85), Inches(1.6), Inches(5.65), Inches(4.5), bg_color=WHITE, border_color=PRIMARY_PURPLE)
    add_badge(s7, Inches(7.05), Inches(1.8), Inches(5.25), Inches(0.36), "PLANNED PRODUCTION ROADMAP (NEXT STEPS)", ACCENT_LAVENDER, PRIMARY_PURPLE)
    r_box = s7.shapes.add_textbox(Inches(7.05), Inches(2.25), Inches(5.25), Inches(3.7))
    rtf = r_box.text_frame
    rtf.word_wrap = True
    rp = rtf.paragraphs[0]
    rp.text = ("🚀 Native Android ROLE_SMS Integration: Package as default SMS app to intercept live carrier SMS before OS notification.\n\n"
               "🚀 Real-Time Call Guardian: Audio transcription & scam analysis of incoming robocalls via Gemini 2.0 Live API.\n\n"
               "🚀 Family Shield Multi-Device Alerts: Instant alerts sent to guardians when an elderly relative receives a high-risk fraud message.\n\n"
               "🚀 Direct DoT Chakshu Integration: 1-click incident reporting to the Indian Department of Telecommunications portal.")
    rp.font.name = FONT_BODY
    rp.font.size = Pt(10.5)
    rp.font.color.rgb = TEXT_MAIN

    # Bottom Known Limitations Note
    lim_card = add_card(s7, Inches(0.8), Inches(6.25), Inches(11.7), Inches(0.65), bg_color=WHITE, border_color=BORDER_COLOR)
    lim_box = s7.shapes.add_textbox(Inches(1.0), Inches(6.3), Inches(11.3), Inches(0.55))
    ltf = lim_box.text_frame
    ltf.word_wrap = True
    lp = ltf.paragraphs[0]
    lp.text = "ℹ️ Current Prototype Scope: Web-based prototype uses client simulator to demonstrate SMS interception prior to native APK compilation."
    lp.font.name = FONT_BODY
    lp.font.size = Pt(10.5)
    lp.font.color.rgb = TEXT_MUTED

    # =========================================================================
    # SLIDE 8: 60-Second Live Demo Flow & Closing Impact
    # =========================================================================
    s8 = create_slide_base(prs, "Live Demo Flow & National Impact",
                           "60-Second Judge Walkthrough & Empowering India's Digital Future", 8)

    # Left Container: 4-Step Live Demo Script
    add_card(s8, Inches(0.8), Inches(1.6), Inches(7.2), Inches(5.15), bg_color=WHITE)
    demo_box = s8.shapes.add_textbox(Inches(1.0), Inches(1.75), Inches(6.8), Inches(4.85))
    dtf = demo_box.text_frame
    dtf.word_wrap = True

    dh = dtf.paragraphs[0]
    dh.text = "60-Second Live Hackathon Demo Script"
    dh.font.name = FONT_HEADING
    dh.font.size = Pt(15)
    dh.font.bold = True
    dh.font.color.rgb = DARK_NAVY

    db = dtf.add_paragraph()
    db.text = ("Step 1: Simulate Attack (15s)\n"
               "• Tap '+ Simulate SMS' in Protected Messages.\n"
               "• Select 'Fake SBI KYC' or 'UPI Refund Trap' — watch Stage 1 tag it High Risk in <1s.\n\n"
               "Step 2: Deep Forensic Inspection & Translation (15s)\n"
               "• Tap the flagged message to open the Threat Analysis Forensic Report.\n"
               "• Review the 82/100 risk score and 3 red flags.\n"
               "• Tap 'ಕನ್ನಡ' or 'हिन्दी' to demonstrate instant vernacular awareness.\n\n"
               "Step 3: Block & Test Domain Quarantine (15s)\n"
               "• Tap 'Block AD-SBIKYC' — re-simulate a message from the same domain.\n"
               "• Observe the persistent Auto-Shield immediately intercept and quarantine it.\n\n"
               "Step 4: Multimodal QR & Screenshot Scan (15s)\n"
               "• Open AI Scanner ──► test fake Electricity Bill UPI QR or suspicious link.")
    db.font.name = FONT_BODY
    db.font.size = Pt(10.5)
    db.font.color.rgb = TEXT_MAIN

    # Right Container: Closing Impact & Vision
    add_card(s8, Inches(8.3), Inches(1.6), Inches(4.2), Inches(5.15), bg_color=WHITE)
    add_badge(s8, Inches(8.5), Inches(1.8), Inches(3.8), Inches(0.36), "MISSION & CLOSING IMPACT", ACCENT_LAVENDER, PRIMARY_PURPLE)

    imp_box = s8.shapes.add_textbox(Inches(8.5), Inches(2.35), Inches(3.8), Inches(4.2))
    itf = imp_box.text_frame
    itf.word_wrap = True

    ip1 = itf.paragraphs[0]
    ip1.text = "“Mrakshak doesn't just block spam — it builds cyber literacy.”"
    ip1.font.name = FONT_HEADING
    ip1.font.size = Pt(14)
    ip1.font.bold = True
    ip1.font.color.rgb = PRIMARY_PURPLE

    ip2 = itf.add_paragraph()
    ip2.text = ("\nBy turning deceptive cyber attacks into teachable moments in local Indian languages, Mrakshak empowers everyday citizens to navigate digital India with confidence.\n\n"
                "• Target Audience: Students, Senior Citizens, Tier-2/3 UPI users.\n"
                "• Public Good: Directly aligns with India's Digital Public Infrastructure (DPI) & DoT Cyber Security Mission.\n\n"
                "Thank you, VIDYUTH 1.0 Judges!")
    ip2.font.name = FONT_BODY
    ip2.font.size = Pt(11)
    ip2.font.color.rgb = TEXT_MUTED

    # -------------------------------------------------------------------------
    # SAVE PRESENTATION
    # -------------------------------------------------------------------------
    output_path = os.path.abspath("Mrakshak_Final_Deck.pptx")
    prs.save(output_path)
    print(f"\n[SUCCESS] Widescreen presentation successfully created at:\n{output_path}")

if __name__ == "__main__":
    generate_deck()
