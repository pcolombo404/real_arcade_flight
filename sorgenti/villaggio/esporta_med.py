# Esporta i pezzi del Medieval Village MegaKit (Quaternius, CC0) per il gioco dell'aereo.
# Uso: python3 -I esporta_med.py <cartella glTF del kit> <uscita.js>
# Per ogni pezzo: posizioni int16 (1/1000 m), normali int8, uv int16 (1/2000), indici uint16, gruppi [materiale, inizio, quanti].
# Le trame: colore 512 px JPEG, rilievo 256 px JPEG, foglie dei rampicanti PNG con trasparenza.
import json, struct, base64, sys, io, os
from PIL import Image
D = sys.argv[1].rstrip('/') + '/'
PEZZI = '''Wall_UnevenBrick_Straight Wall_UnevenBrick_Door_Round Wall_UnevenBrick_Door_Flat Wall_UnevenBrick_Window_Wide_Round
Wall_UnevenBrick_Window_Thin_Round Wall_UnevenBrick_Window_Wide_Flat Wall_Plaster_Straight Wall_Plaster_Straight_Base
Wall_Plaster_WoodGrid Wall_Plaster_Window_Wide_Round Wall_Plaster_Window_Thin_Round Wall_Plaster_Window_Wide_Flat
Wall_Plaster_Door_Round Wall_Plaster_Door_Flat Wall_Arch Wall_BottomCover
Window_Wide_Round1 Window_Thin_Round1 Window_Wide_Flat1 WindowShutters_Wide_Round_Open WindowShutters_Wide_Round_Closed
WindowShutters_Thin_Round_Open WindowShutters_Thin_Round_Closed WindowShutters_Wide_Flat_Open WindowShutters_Wide_Flat_Closed
Door_1_Round Door_4_Round Door_8_Round Door_4_Flat DoorFrame_Round_WoodDark DoorFrame_Flat_WoodDark
Floor_WoodDark Floor_WoodLight Floor_UnevenBrick Floor_Brick Floor_WoodDark_Half1 Floor_WoodDark_Half3
Corner_Exterior_Wood Corner_Exterior_Brick Corner_Interior_Small
Roof_RoundTiles_6x6 Roof_RoundTiles_6x8 Roof_RoundTiles_6x10 Roof_RoundTiles_4x4 Roof_RoundTiles_4x6 Roof_RoundTiles_8x8 Roof_RoundTiles_8x10
Roof_Front_Brick4 Roof_Front_Brick6 Roof_Front_Brick8 Roof_Tower_RoundTiles Roof_Dormer_RoundTile
Stair_Interior_Simple Stair_Interior_Solid Balcony_Simple_Straight Balcony_Cross_Straight
Overhang_Plaster_Long Overhang_UnevenBrick_Long Overhang_Roof_Plaster
Prop_Crate Prop_Wagon Prop_Chimney Prop_Chimney2 Prop_WoodenFence_Single Prop_WoodenFence_Extension1 Prop_Vine1 Prop_Vine2 Prop_Vine4 Prop_Vine6
Prop_Support Prop_ExteriorBorder_Straight1 Prop_Brick1 Prop_Brick2 Prop_MetalFence_Simple Stairs_Exterior_Straight'''.split()

def load(nm):
    g = json.load(open(D + nm + '.gltf')); b = open(D + g['buffers'][0]['uri'], 'rb').read()
    def acc(i):
        a = g['accessors'][i]; bv = g['bufferViews'][a['bufferView']]; off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; fmt = {5126: 'f', 5123: 'H', 5125: 'I', 5121: 'B'}[a['componentType']]
        st = bv.get('byteStride', n * struct.calcsize(fmt))
        return [struct.unpack_from('<' + fmt * n, b, off + k * st) for k in range(a['count'])]
    out = []
    for nd in g['nodes']:
        if 'mesh' not in nd: continue
        assert not any(k in nd for k in ('translation', 'rotation', 'scale')), nm
        for p in g['meshes'][nd['mesh']]['primitives']:
            at = p['attributes']
            out.append((g['materials'][p['material']]['name'], acc(at['POSITION']), acc(at['NORMAL']), acc(at['TEXCOORD_0']), [i[0] for i in acc(p['indices'])]))
    return out

mats = []; res = {}; S = 1000; SU = 2000
for nm in PEZZI:
    P = []; N = []; U = []; I = []; G = []
    for mat, Pp, Nn, Uu, Ii in load(nm):
        if mat not in mats: mats.append(mat)
        used = sorted(set(Ii)); remap = {v: k for k, v in enumerate(used)}; b = len(P) // 3; i0 = len(I)
        for v in used:
            P += [round(c * S) for c in Pp[v]]; N += [round(c * 127) for c in Nn[v]]; U += [round(max(-16, min(16, c)) * SU) for c in Uu[v]]
        I += [b + remap[i] for i in Ii]; G.append([mats.index(mat), i0, len(Ii)])
    assert max(map(abs, P)) < 32767 and len(P) // 3 < 65536, nm
    e = lambda f, a: base64.b64encode(struct.pack('<%d%s' % (len(a), f), *a)).decode()
    res[nm] = {'p': e('h', P), 'n': e('b', N), 'u': e('h', U), 'i': e('H', I), 'g': G}

def img(fn, size, fmt):
    im = Image.open(D + fn); im = im.convert('RGBA' if fmt == 'PNG' else 'RGB').resize((size, size), Image.LANCZOS)
    bb = io.BytesIO(); im.save(bb, fmt, **({'quality': 82} if fmt == 'JPEG' else {}))
    return 'data:image/%s;base64,' % ('png' if fmt == 'PNG' else 'jpeg') + base64.b64encode(bb.getvalue()).decode()
TEX = {}
for t in ['WoodTrim', 'Plaster', 'UnevenBrick', 'RoundTiles', 'Brick', 'RockTrim']:
    TEX[t] = img('T_%s_BaseColor.png' % t, 512, 'JPEG'); TEX[t + 'N'] = img('T_%s_Normal.png' % t, 256, 'JPEG')
TEX['MetalOrnaments'] = img('T_MetalOrnaments_BaseColor.png', 256, 'JPEG')
TEX['Vine'] = img('T_VineLeaf_png.png', 256, 'PNG')
open(sys.argv[2], 'w').write('// Medieval Village MegaKit di Quaternius (CC0 1.0), https://quaternius.com\nconst MED=' +
    json.dumps({'m': mats, 'q': S, 'qu': SU, 'pezzi': res}, separators=(',', ':')) + ';\nconst MEDT=' + json.dumps(TEX, separators=(',', ':')) + ';\n')
print(len(PEZZI), 'pezzi', mats, os.path.getsize(sys.argv[2]) // 1024, 'KB', file=sys.stderr)
