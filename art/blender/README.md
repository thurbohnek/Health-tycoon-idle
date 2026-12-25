# Living Glaze: Blender-settet

Python-sett som lager alt 3D i Health Tycoon Idle fra bunnen av: folk, romvesener, maskiner, bygg, landskap, planeter og skip. Ingen nedlastede modeller eller teksturer. Stilen følger `docs/research/22-visuell-identitet.md`.

## Kom i gang

```bash
/opt/blend/v/bin/python art/blender/kit/examples/hero_01.py ut.png preview   # 270x585, ca. halvannet minutt
/opt/blend/v/bin/python art/blender/kit/examples/hero_01.py ut.png half      # 540x1170
/opt/blend/v/bin/python art/blender/kit/examples/hero_01.py ut.png final     # 1080x2340, 15 til 16 minutter målt med annet arbeid i gang
/opt/blend/v/bin/python art/blender/kit/examples/catalog.py people /tmp/kit  # se delene i settet
```

`half` og `final` tar et fjerde argument, `x0,y0,x1,y1` fra 0 til 1 (y nedenfra), som bare tegner et utsnitt. Bruk det til å sjekke ansikter.

```python
import sys; sys.path.insert(0, 'art/blender')
from kit import *
from kit import machines, items, buildings, space, nature

reset()                                   # alltid først
light('stone_age')                        # sol, himmel, dis
ground(60)
person('healer', pose='kneel_care', loc=(-.5, 0, 0), rot_z=1.2)
person('patient', seed=5, pose='sit_mat', ail='arm', loc=(.5, 0, 0), rot_z=-1.1)
machines.fire((0, -1, 0), .30)
work((0, 0, .8), dist=12)                 # spillkameraet
shot('bilde.png', PREVIEW, samples=32)
```

**Regler for alle deler:** meter, Z opp, forsiden mot -Y, origo nederst i midten. `loc`, `rot_z` (radianer) og `parent` finnes nesten overalt. Samme argumenter og `seed` gir samme modell. `upgraded=True` gir glasur og lysende søm.

## Moduler

| Fil | Viktigste funksjoner |
|---|---|
| `core.py` | `reset`, `Clay` (leireskulptur), `lathe`, `box`, `tube`, `grid_mesh`, `empty`, `instance`, `merge`, `bbox`, `noise`, `fbm` |
| `materials.py` | `mat(kind)`: `clay skin cloth hair leaf wood stone metal glaze plastic pearl soft glass water sand seam screen flame ember ghost veil` |
| `lighting.py` | `light(age, **endring)`, `lamp`, `studio`, `AGES` (15 æraer + `golden`, `star_port`, `space`), `ERAS` |
| `camera.py` | `camera`, `work`, `wander`, `rise`, `orbit`, `look_dev` |
| `render.py` | `shot`, `finish`, `sheet`, `PREVIEW`, `FINAL` |
| `people.py` | `person`, `crowd`, `socket`, `reach_to`, `rigged`, `BODIES`, `POSES`, `SKINS`, `HAIRS` |
| `nature.py` | `Land` (sanddyner, eng, elv, fotspor), `ground`, `rock`, `rocks`, `grass`, `reeds`, `tree`, `bush`, `clouds`, `birds`, `wisps` |
| `items.py` | `item`, `stack` (de åtte id-ene i `data/items.json`), `bowl`, `pot`, `jug`, `basket`, `herb_bundle`, `cloth_fold`, `roll`, `staff` |
| `pads.py` | `sprout_stone`, `lifeline`, `tag` |
| `buildings.py` | `wall`, `column`, `roof_leaf`, `floor_tile`, `room`, `shelter`, `bay`, `ring`, `gallery`, `tower`, `centre(step)` |
| `machines.py` | `fire`, `flames`, `mat_bed`, `bed`, `xray(level)`, `scanner(level)`, `pharmacy_shelf`, `basin` |
| `aliens.py` | `alien('mirrimi' / 'veluun' / 'karrok' / 'hoom')` |
| `space.py` | `planet(kind)`, `moon_ring`, `seed_ship(open_)`, `visitor_ship(kind)`, `star_port` |
| `export.py` | `glb`, `simplify`, `triangles` |

## Folk

- **Kropp:** `adult slim broad round curvy tall elder short teen child toddler`.
- **Jobb:** `healer doctor nurse surgeon porter cleaner dentist therapist pharmacist`. Klærne følger `age`.
- **Positurer:** `stand walk walk2 walk_staff hunched support hold_arm belly_ache toothache headache carry cradle reach wave cheer point clipboard kneel kneel_care sit_mat sit_chair lie`.
- **Endre én ting:** `tweak=dict(hl=(x, y, z))` flytter venstre håndledd. `reach_to(punkt, loc, rot_z, kropp)` regner om et punkt i verden, så hender kan møtes.
- **Klær for hånd:** `wear=[dict(kind='tunic', col='#3F6F78', trim='#E3C79A', length=1, sleeve=.5, belt='#7A4A30'), dict(kind='shawl', col='#8FA398')]`. Typer: `tunic trousers shawl cloak apron cap wrap scarf straw band visor`.
- **Plage og leging:** `ail='arm'` (`arm_l leg head belly`) gjør delen matt og grå. `healed=True` gir glasurbånd og søm på arm og bein; på hode og mage forsvinner bare det grå.
- **Detalj:** `hero` nær kamera, `near` standard, `mid` i folkemengde, `far` for spillmodeller.

## Skulptur med `Clay`

```python
c = Clay('#C46A4A')
c.ball((0, 0, .3), .3)
c.limb((0, 0, .5), (0, 0, 1), .10, .05, k=.08)     # k = hvor mykt formene smelter sammen
c.ball((0, -.3, .3), .1, op='sub', k=.03)          # trykk en grop
c.push(folds((0, 0, 1), 9, .01))                   # folder; from kit.core import folds
ob = c.mesh('ting', mat('clay'), voxel=.01)        # voxel = detalj
```

Farge ligger i hjørnepunktene (`Col`), så få materialer dekker alt.

## Til spillet

```python
arm, ob = rigged(5, tris=1500, body='adult', age='stone_age')   # 11 bein: idle, walk, carry
glb([arm], 'person.glb')                    # nær kamera: tris=4500, detail='mid'
f = machines.fire(); simplify(f, 6000); glb([f], 'fire.glb')
```

Bevegelige deler er egne navngitte barn: `spin`, `slide`, `flames`, `tube`, `screen`. `glb` bytter til enkle PBR-materialer, så kall den **til slutt**. Prosedyremønstre (sandbølger, vev, tremønster) følger ikke med til glTF; bare form, farge, ruhet og lys gjør det.

## Tips

- Se på hvert bilde. Bruk `border=` for å sjekke små ting i full størrelse.
- `raw='x.npy'` i `shot` lagrer lyset. Da kan `finish('x.npy', 'ut.png', exposure=1.1)` kjøres på nytt uten ny render.
- Alle bilder bruker to tråder. Kjør lange renderer i bakgrunnen med `timeout`.
- Bygg `centre(step)` med lav `detail`. Trinn 7 og 8 er store.
- `tag(font=...)` tar en `.ttf`. Uten den brukes Blenders egen skrift, bare til skisser.

## Kontrollert og ikke kontrollert

- **Sett og vurdert i bilde:** alt `catalog.py` tegner, blant annet folk, æraer, lys, maskiner, bygg, romvesener og planeter. Gangen er sett i enkeltbilder.
- **Sjekket uten bilde:** GLB for person, ild og pad kan leses inn i Blender igjen, med farger, bein og tre animasjoner. Ikke åpnet i three.js.
- **Skrevet, men ikke sett i bilde:** `centre` for andre trinn enn 5.
- **Kjente svakheter:** stjernehavnen mangler fot under stilken. Halsen er lang på noen kropper. `rigged` uten `detail` har ikke tegnet ansikt.
- **Ikke bekreftet:** fart på telefon, utseende i three.js og historisk riktig form på røntgen. En historiker må se på den før den brukes.

## Lisens

Skript som bruker Blenders Python-kode må være GPL når de publiseres (`docs/research/19-grafikkmotor.md`). Filene er merket `SPDX-License-Identifier: GPL-3.0-or-later`. Eieren må bekrefte valget og legge inn selve lisensteksten. Bilder og modeller som skriptene lager, er ikke omfattet av dette.
