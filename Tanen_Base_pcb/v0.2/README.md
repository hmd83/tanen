# TanenBase carrier PCB — v0.2 (easier hand assembly)

v0.2 of the passive carrier board. It is **mechanically identical to v0.1**:
same 53 × 45 mm outline, same four M3 holes, same cable-tie slots, and the same
positions for the XIAO + Wio-SX1262 stack, the NAU7802 breakout, R1 and the
DS18B20 screw terminal. It fits the same Sonoff IP66 box with no changes.

| File | Contents |
|------|----------|
| `TanenBase_v0.2.kicad_sch` / `.kicad_pcb` / `.kicad_pro` | KiCad 10 project |
| `TanenBase_v0.2_Gerber/` + `.zip` | Gerbers and drill files for the fab house |
| `TanenBase_v0.2_schematic.pdf` | Schematic printout |
| `render_top.png` / `render_bottom.png` | 3D renders |

v0.1 (`../XIAO_nRF54L15 V1.*`) is left untouched: it is the board that was built
and verified.

![top](render_top.png)

## What changed from v0.1

| | v0.1 | v0.2 | Why |
|---|---|---|---|
| Battery in (J2) | 2.54 mm pin header, Dupont | **JST-XH 2-pin**, left edge | Keyed and latching: can't be plugged in reversed or shake loose |
| On/off (J3) | 3-pin header + jumper | **JST-XH 2-pin** for the panel key switch | The BOM's key switch plugs straight in |
| Battery out to XIAO (J4) | 2.54 mm header | **JST-XH 2-pin**, same spot | Make one pigtail, solder it to the XIAO BAT+/BAT- pads, plug in |
| Bulk cap | — | **none** | The deployed 3× AAA Li/FeS₂ pack supplies the ~92 mA LoRa TX burst directly. The 470 µF requirement in `docs/POWER_BUDGET.md` was for the old ER14505 Li-SOCl₂ cell. If you ever go back to Li-SOCl₂, add the cap again |
| TanenButton (J5) | not on the board (loose wire to D2) | **JST-XH 2-pin, D2 + GND** | The 12 mm panel button plugs in; D2 was already the firmware's button pin |
| C2 | — | 100 nF on D2, **DNP** (do not fit) | Fit it only if the button wire leaves the enclosure (see v0.1 README) |
| QR code (front + back) | old link | **https://tanen.eu/setup** | Checked: decodes from the rendered board |
| Branding | — | **tanen.eu** + TanenBase on the front, **tanen.eu** on the back | |
| Silkscreen | | `+`/`-` on every power connector, `BATT`/`KEY`/`BTN` labels, "CUT Wio K1-D0 first!" under the module, `TanenBase v0.2` | |
| DS18B20 (J1) | KF301 screw terminal | unchanged | A push-in terminal is 12–14.5 mm deep and would block the XIAO USB-C port |

Electrical design is unchanged: the same nets go to the XIAO (D0 1-Wire with
the 4.7 kΩ R1, D6/D7 I²C to the NAU7802, 3V3/GND). New nets: `VBAT+`, `VBAT_SW`,
`VBAT-` (battery path, kept separate from GND as in v0.1) and `D2` (button).
**No firmware change.**

Battery path: `J2 BATT IN` (3× AAA Li/FeS₂) → `J3 key switch` → `J4` → pigtail → XIAO BAT+/BAT- pads.

## Carrier BOM (parts soldered to the board)

| Ref | Part | Qty | Notes |
|---|---|---|---|
| J1 | KF301-3P screw terminal, 5.08 mm | 1 | DS18B20 (3V3 / SIG / GND), unchanged |
| J2, J3, J4, J5 | JST **B2B-XH-A** vertical header, 2-pin, 2.50 mm | 4 | Or any XH-compatible 2-pin |
| — | JST **XHP-2** housing + **SXH-001T-P0.6** crimps (or pre-crimped XH 2-pin pigtails) | 4 | Battery holder, key switch, button, XIAO BAT pigtail |
| C2 | 100 nF ceramic, 2.5 mm pitch | 0 | DNP by default |
| R1 | 4.7 kΩ axial | 1 | 1-Wire pull-up, unchanged |
| U1 | XIAO nRF54LM20A on Wio-SX1262 | 1 | Unchanged |
| U2 | Adafruit NAU7802 breakout | 1 | Unchanged |

## Assembly order

1. **Cut the Wio-SX1262 K1/R2 trace to D0** (see `../README.md`). Without the cut, DS18B20 reads fail.
2. Solder the low parts first: **R1**, then the four **JST-XH headers** (J2–J5), then **J1**.
3. Fit the Wio-SX1262 + XIAO stack and the NAU7802 breakout as in v0.1.
4. Make the BAT pigtail: XH 2-pin, red → XIAO BAT+, black → XIAO BAT-; plug into J4 (`+` on the left).
5. Plug in battery (J2), key switch (J3) and button (J5).

## Checks run on this design (KiCad 10.0.9)

- DRC: 0 unconnected items, **0 schematic-parity issues**. The 10 remaining
  errors are board-edge clearances on the M3 hole pads and XIAO pad stubs,
  the same as on the fabricated v0.1 board.
- ERC: only "library not in configuration" warnings and "pin not driven"
  notes on D6/D7/power that v0.1 also has.
- QR code decoded from the rendered top and bottom images: `https://tanen.eu/setup`.

## Not verified yet — check before ordering

- Height: the plugged-in JST-XH connectors on J2/J3 are about 10 mm tall. Check the clearance to the lid and the antenna lead.
- J4 sits where the v0.1 header was, right below the XIAO USB-C port. Check that a USB-C plug still fits with the J4 pigtail plugged in.
- Build one board and repeat the v0.1 sleep-current check (8 µA reference, `docs/POWER_BUDGET.md`).
