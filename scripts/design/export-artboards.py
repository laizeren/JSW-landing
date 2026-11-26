"""Export independently animated artwork from the outlined Illustrator PDF.
Usage: python export-artboards.py path/to/source.ai (pypdfium2 and Pillow).
Coordinates below are in the designer's 1280-wide preview space.
"""
import ctypes as ct
import json
import math
from pathlib import Path
import sys

import pypdfium2 as pdf
import pypdfium2.raw as api

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public/images/artboards"
OUT.mkdir(parents=True, exist_ok=True)
doc = pdf.PdfDocument(sys.argv[1])
manifest = {}
facebook = 'https://www.facebook.com/profile.php?id=61585428136555'
instagram = 'https://www.instagram.com/jsw.advisory/'
from urllib.parse import quote

address = 'Suite 3, Level 21, Tower A, Plaza 33, No.1, Jalan Kemajuan, Seksyen 13, 46200, Petaling Jaya, Selangor'
mail = 'mailto:business@jswadvisory.co'

def layer(name, rect, label, tag='p', action=None):
    return dict(name=name, rect=rect, label=label, tag=tag, action=action)

def band(name, top, bottom, label, tag='p'):
    return layer(name, (0,top,1280,bottom), label, tag)

def heading(kicker, title, intro):
    return [band('kicker',25,78,kicker),band('heading',78,205,title,'h2'),band('intro',205,259,intro)]

nav = [('About Us','#about'),('Recognition','#recognition'),('Our Team','#founders'),('Our Gallery','#events-gallery'),('Let’s Talk','#contact')]
boards = {
1: [
    layer('logo',(10,0,110,78),'JSW Advisory','a','#top'),
    *[layer('nav-'+str(i),(x,10,x+115,70),label,'a',href) for i,((label,href),x) in enumerate(zip(nav,[260,430,620,800,985]))],
    layer('kicker',(58,169,400,210),'Enterprise Capital Stewardship'),
    layer('heading',(56,216,533,331),'A stronger financial future, built together.','h1'),
    layer('intro',(56,331,530,398),'Financial & business growth support for entrepreneurs, families and SMEs — shaped around your goals, cash flow and next chapter.'),
    layer('approach',(60,400,225,465),'Explore our approach','a','#recognition'),
    layer('grow',(226,400,390,465),'Grow with JSW','a','#contact'),
    layer('motto',(60,504,390,552),'We Connect · Solve · Grow Together'),
    layer('facebook',(65,635,125,710),'JSW Advisory on Facebook','a',facebook),layer('instagram',(126,635,188,710),'Instagram','a',instagram)
],
2: heading('Who We Are','More than solutions. A partner in growth.','Progress looks different for every person and every business. We start by listening, then bring the right people and practical financial perspectives around the table. JSW Advisory works with business owners, families and aspiring professionals to make complex decisions feel clearer and the next step more achievable.') +
    [layer(n,(x,y,x+480,y+135),s,'article') for n,x,y,s in [
        ('understand',145,370,'01 Understand. Learn what matters to you and where you want to go.'),
        ('analyse',715,370,'02 Analyse. Review your current position, needs and opportunities.'),
        ('strategise',145,556,'03 Strategise. Explore suitable options and create a clear way forward.'),
        ('grow',715,556,'04 Grow. Stay connected as your priorities and circumstances evolve.')]],
3: heading('What We Do','Empowering businesses. Unlocking opportunities.','Practical financial and business solutions designed to help individuals and businesses move forward with confidence.') +
    [band('cash',309,424,'01 Cash Flow Solutions. Helping individuals and businesses identify suitable financial solutions to better manage cash flow and improve financial efficiency.','article'),
     band('debt',428,543,'02 Debt Resolution. Helping clients understand their financial position and explore suitable solutions for managing and resolving debt challenges.','article'),
     band('expansion',547,660,'03 Business Expansion. Solutions helping businesses improve conversion opportunities, strengthen sales performance, and unlock new growth opportunities through strategic solutions and resource integration.','article'),
     band('note',667,718,'Every recommendation is subject to individual circumstances, product terms, eligibility and applicable requirements.')],
4: heading('Milestones & Recognition','Celebrating achievements. Recognising excellence.','Our vision is to build a sustainable and mutually beneficial business ecosystem by strengthening proven business models, empowering SMEs through financial & business solutions and creating new opportunities for growth.') +
    [layer('card-'+str(i),(x,280,x+290,710),label,'article') for i,(x,label) in enumerate([
        (58,'Malaysia Record. Recognised for the largest life insurance coverage sold to an individual in Malaysia.'),
        (505,'Malaysia Record. A high-performing team with nationwide experience, professional expertise and a commitment to helping clients achieve better financial outcomes.'),
        (935,'Cross-Industry Network. Creating sustainable partnerships that help clients, business partners and teams grow together.')])],
5: [layer('business',(55,190,590,425),'For business owners. Make your next move with clarity. Whether you are strengthening cash flow, protecting a key person or looking for new business connections, start with a conversation about the opportunity in front of you.','article'),
    layer('business-link',(55,446,270,523),'Explore business support','a','#contact'),
    layer('personal',(710,190,1240,425),'For individuals & families. Plan for what matters to you. Understand your current cover and financial priorities, then consider options that fit your needs, responsibilities and future plans.','article'),
    layer('personal-link',(710,446,920,523),'Explore personal planning','a','#contact')],
6: heading('People Make the Difference','Grow together. Lead together.','A team committed to learning, sharing experience & helping people move forward.'),
7: heading('People Make the Difference','Inspire People. Empower Leaders.','Great leadership begins with people, inspiring growth, building confidence and empowering others to lead with purpose.'),
8: heading('Moments That Matter','Celebrating achievements. Sharing our stories.','Discover our testimonials & achievements as we grow together with our clients and partners.') +
   [layer('event',(64,271,628,684),'Event — TBC Photo','figure'),layer('testimonial',(643,271,1210,684),'Testimonial — TBC Video','figure')],
9: [layer('career-heading',(55,28,500,205),'Career Opportunities. Build a career with purpose.','h2'),
    layer('career-copy',(675,83,1240,165),'We believe people grow when they have a supportive team, room to learn and meaningful goals to work toward. If you are ambitious and open to developing, let’s talk about the path ahead.'),
    layer('career-button',(679,171,847,225),'Explore a Career','button','career'),
    layer('contact-heading',(55,330,520,512),'Let’s Connect. Your next step starts here.','h2'),
    layer('contact-copy',(685,410,1235,465),'Tell us what you are working toward. We’ll help you find the right person to speak with.'),
    layer('contact-link',(680,470,850,530),'Contact Us','a',mail),
    band('partners',610,712,'Our partners. TBC Partner Logo'),
    layer('company',(64,745,350,797),'JSW Advisory Sdn. Bhd. 202601003060 (1665157-K)'),
    layer('email',(63,798,347,816),'business@jswadvisory.co','a',mail),
    layer('address',(63,818,420,851),address,'a','https://www.google.com/maps/search/?api=1&query='+quote(address)),
    layer('legal',(65,858,485,909),'© 2026 JSW Advisory Sdn. Bhd. All Rights Reserved. Privacy Policy | Terms & Conditions | Disclaimer | Cookie Policy'),
    *[layer('footer-'+str(i),(x,825,r,852),label,'a',href) for i,((label,href),(x,r)) in enumerate(zip(nav,[(872,942),(942,1019),(1019,1094),(1094,1168),(1168,1233)]))],
    layer('footer-facebook',(1109,857,1148,906),'JSW Advisory on Facebook','a',facebook),layer('footer-instagram',(1149,857,1187,906),'Instagram','a',instagram),layer('footer-whatsapp',(1188,857,1233,906),'WhatsApp')]
}
for page, people, edges, btn_y in [(6,['Joey Lai','Shee Wuen'],[282,650,1000],627),(7,['Jason Chia','Dexmond Wong','Macso Chow','Bionn Yu'],[40,335,640,945,1245],648)]:
    for i,name in enumerate(people):
        x,r = edges[i:i+2]
        role = ('Founder' if i==0 else 'Co-Founder') if page==6 else 'Leader'
        boards[page].extend([layer('person-'+str(i),(x,259,r,btn_y),name+' — '+role+' of JSW Advisory','article'),
                             layer('profile-'+str(i),(x,btn_y,r,690),'Learn more about '+name,'button',name)])

def num(value):
    return f'{value:.3f}'.rstrip('0').rstrip('.') or '0'

def color(obj, read):
    channels = [ct.c_uint() for _ in range(4)]
    read(obj, *(ct.byref(v) for v in channels))
    return '#' + ''.join(f'{v.value:02x}' for v in channels[:3])

def path_svg(obj, height):
    matrix = obj.get_matrix()
    commands = []
    curve = []
    for n in range(api.FPDFPath_CountSegments(obj)):
        seg = api.FPDFPath_GetPathSegment(obj,n)
        x,y = ct.c_float(),ct.c_float()
        api.FPDFPathSegment_GetPoint(seg,ct.byref(x),ct.byref(y))
        x,y = matrix.on_point(x.value,y.value)
        pt = f'{num(x/1.5)} {num((height-y)/1.5)}'
        kind = api.FPDFPathSegment_GetType(seg)
        if kind == api.FPDF_SEGMENT_BEZIERTO:
            curve.append(pt)
            if len(curve)==3:
                commands.append('C'+' '.join(curve))
                curve = []
        else:
            commands.append(('M' if kind==api.FPDF_SEGMENT_MOVETO else 'L')+pt)
        if api.FPDFPathSegment_GetClose(seg):
            commands.append('Z')
    fill,stroke = ct.c_int(),ct.c_int()
    api.FPDFPath_GetDrawMode(obj,ct.byref(fill),ct.byref(stroke))
    paint = color(obj,api.FPDFPageObj_GetFillColor) if fill.value else 'none'
    attrs = f'fill="{paint}"'
    if fill.value == api.FPDF_FILLMODE_ALTERNATE:
        attrs += ' fill-rule="evenodd"'
    if stroke.value:
        width=ct.c_float()
        api.FPDFPageObj_GetStrokeWidth(obj,ct.byref(width))
        attrs += f' stroke="{color(obj,api.FPDFPageObj_GetStrokeColor)}" stroke-width="{num(width.value*math.hypot(matrix.a,matrix.b)/1.5)}"'
    return '<path '+attrs+' d="'+''.join(commands)+'"/>'

for number, layers in boards.items():
    page=doc[number-1]
    height=page.get_height()
    elements=list(page.get_objects(max_depth=1))
    groups={item['name']:[] for item in layers}
    removed=[]
    for index,obj in enumerate(elements):
        l,b,r,t=obj.get_bounds()
        x,y=(l+r)/3,(height-(b+t)/2)/1.5
        # Omit the solid frames behind the outlined captions from the web export.
        if (number,index) in [(6,51),(7,254),(8,61),(9,236)]:
            removed.append(obj)
            continue
        if obj.type!=api.FPDF_PAGEOBJ_PATH or r-l>1850 or (number==5 and index<5) or (number==9 and index<3):
            continue
        for item in layers:
            a,c,e,f=item['rect']
            if a<=x<e and c<=y<f:
                groups[item['name']].append(obj)
                removed.append(obj)
                break
    result=[]
    for item in layers:
        name=item['name']
        objects=groups[name]
        if objects:
            bounds=[o.get_bounds() for o in objects]
            x=math.floor(min(v[0] for v in bounds)/1.5)-1
            y=math.floor((height-max(v[3] for v in bounds))/1.5)-1
            w=math.ceil(max(v[2] for v in bounds)/1.5)+1-x
            h=math.ceil((height-min(v[1] for v in bounds))/1.5)+1-y
            paths='\n'.join(path_svg(o,height) for o in objects)
            filename=f'{number}-{name}.svg'
            (OUT/filename).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}">\n{paths}\n</svg>')
        else:
            raise ValueError(f'No artwork for {number}/{name}')
        result.append(dict(name=name,label=item['label'],tag=item['tag'],action=item['action'],file=filename,box=[x,y,w,h]))
    for obj in removed:
        page.remove_obj(obj)
    bitmap=page.render(scale=1.5)
    im=bitmap.to_pil().convert('RGB')
    ranges={1:[('header',0,78),('hero',78,720)],9:[('careers',0,303),('contact',303,606),('partners',606,719),('footer',719,height/1.5)]}.get(number,[(str(number),0,720)])
    for key,start,end in ranges:
        selected=[dict(item,box=[item['box'][0],round(item['box'][1]-start,3),*item['box'][2:]]) for item in result if start <= item['box'][1]+item['box'][3]/2 < end]
        background=f'{key}-background.webp'
        im.crop((0,round(start*2.25),im.width,round(end*2.25))).save(OUT/background,lossless=number not in (1,5,9),quality=95,method=5)
        manifest[key]=dict(height=round(end-start,3),background=background,layers=selected)
    page.close()
(ROOT/'src/data/artboards.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n')
