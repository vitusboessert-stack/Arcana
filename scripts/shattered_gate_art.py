"""Original Arcana artwork for the Shattered Gate district."""
from PIL import Image, ImageDraw

NPC_IDS = ('stellarch', 'magister-vey')


def character(name, portrait=False):
    """Ione carries an armillary sphere; Vey carries a lantern staff."""
    ion = name == 'stellarch'
    art = Image.new('RGBA', (64, 64))
    d = ImageDraw.Draw(art)
    ink = '#201a2a'
    cloth = '#39446b' if ion else '#68435e'
    hem = '#8291b6' if ion else '#ac805e'
    lit = '#59698d' if ion else '#8b5573'
    skin = '#cf936c' if ion else '#e5b28a'
    hair = '#41374a' if ion else '#bcb1ad'
    d.ellipse((9, 46, 57, 57), fill='#24203585')
    d.polygon([(13,49),(15,28),(22,24),(41,24),(49,34),(50,49),(44,54),(17,54)], fill=ink)
    d.polygon([(16,46),(17,32),(25,26),(39,26),(46,33),(47,50),(36,52),(19,50)], fill=cloth)
    d.polygon([(17,32),(24,28),(28,31),(23,39),(21,48),(17,46)], fill=lit)
    d.line((27,32,25,48,30,51), fill=hem, width=2)
    d.line((39,33,43,43,42,49), fill=lit, width=2)
    d.rectangle((19,53,27,56), fill=ink)
    d.rectangle((36,53,44,56), fill=ink)
    d.polygon([(20,12),(25,7),(39,7),(44,13),(43,28),(38,32),(27,31),(21,26)], fill=ink)
    d.polygon([(23,15),(28,11),(37,12),(42,17),(41,25),(37,29),(28,28),(24,24)], fill=skin)
    d.line((25,22,26,26,33,28), fill='#a67264', width=2)
    d.rectangle((34,20,36,22), fill='#fae1bc')
    d.point((35,21), fill=ink)
    d.point((39,21), fill=ink)
    d.line((37,24,39,24), fill='#905858')
    if ion:
        d.polygon([(19,13),(24,7),(29,5),(38,6),(44,10),(44,16),(40,16),(36,12),(33,16),(28,17),(27,28),(22,30),(19,24)], fill=hair)
        d.line((21,16,25,10,31,9), fill='#746889', width=2)
        d.rectangle((25,23,26,26), fill='#dac397')
        for x,y in ((23,36),(29,41),(39,38),(33,46),(43,44)):
            d.point((x,y), fill='#daceb5')
        d.ellipse((42,27,58,43), fill=ink)
        d.ellipse((44,29,56,41), outline='#c59a63', width=2)
        d.ellipse((47,29,53,41), outline='#e0bd88')
        d.line((43,36,57,33), fill='#e9cd95')
        d.rectangle((49,42,51,47), fill='#ae835a')
    else:
        d.polygon([(18,15),(23,12),(27,5),(35,3),(43,9),(44,14),(48,16),(47,18),(20,18)], fill=ink)
        d.polygon([(22,14),(27,12),(29,6),(35,5),(40,10),(41,14),(46,16),(22,16)], fill=cloth)
        d.line((28,12,41,12), fill=hem, width=2)
        d.polygon([(24,22),(28,25),(32,24),(34,22),(39,25),(41,25),(38,33),(33,36),(28,32),(25,28)], fill=hair)
        d.line((28,27,32,32,34,32), fill='#e6d7cd', width=2)
        d.rectangle((30,38,34,41), fill='#ccad76')
        d.line((48,17,50,53), fill=ink, width=4)
        d.line((48,18,50,51), fill='#9a6f53', width=2)
        d.polygon([(44,13),(47,9),(52,9),(55,13),(54,19),(46,19)], fill=ink)
        d.rectangle((47,12,52,17), fill='#bd90cc')
        d.rectangle((48,13,51,15), fill='#edd1ec')
    if not portrait:
        return art
    bust = art.crop((13,2,56,45)).resize((64,64), Image.Resampling.NEAREST)
    return bust


def gate():
    """A broken stone arch with visible masonry, inlaid runes and a split plinth."""
    art = Image.new('RGBA', (96,96))
    d = ImageDraw.Draw(art)
    d.ellipse((7,59,90,90), fill='#26203690')
    d.polygon([(8,77),(18,66),(72,62),(87,75),(75,87),(23,88)], fill='#332c45')
    d.polygon([(14,76),(24,69),(72,66),(81,75),(71,82),(24,85)], fill='#655971')
    for x,y in ((20,76),(30,79),(66,73),(74,77),(40,76),(56,82)):
        d.line((x,y,x+6,y-2), fill='#9c8799', width=2)
    for outline, stone in [
        ([(18,75),(17,54),(22,33),(33,19),(43,15),(46,24),(40,31),(34,35),(29,49),(28,73)], '#777087'),
        ([(55,17),(66,20),(76,29),(83,52),(82,73),(70,75),(70,52),(66,41),(59,34),(54,29),(59,25)], '#655c77'),
    ]:
        d.polygon(outline, fill='#242032')
        d.polygon([(x+2 if x<50 else x-2,y+2) for x,y in outline], fill=stone)
    for x,y,w in ((21,64,7),(19,55,8),(22,46,8),(25,37,8),(32,27,9),(71,63,8),(73,54,8),(70,45,8),(66,36,8),(59,27,9)):
        d.line((x,y,x+w,y), fill='#41384e', width=2)
        d.line((x,y-2,x+w-2,y-2), fill='#9b8ba3')
    for x,y in ((27,50),(25,58),(71,47),(75,58)):
        d.line((x-2,y,x+2,y),fill='#cc9bdf')
        d.point((x,y+1),fill='#f0c2e8')
    d.line((45,31,48,41,45,47,51,55,49,66), fill='#514066', width=5)
    d.line((45,31,48,41,45,47,51,55,49,66), fill='#c293e1', width=2)
    d.point((47,40),fill='#ffe1ff')
    return art
