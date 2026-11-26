# Voice script

Every spoken line in the game, grouped by character. Record or generate each line and save it as **`game/voices/<file>.mp3`**, using the file name in the table.

Then add the file name (without .mp3) to `VOICE_FILES` in `game/missions/voices.js`, or send the files to me and I'll add them. Any line without a recording is read by the device's built-in voice.

- **Total:** 137 lines
- **Regenerate this file** after changing any dialogue: `node tools/voice-script.js`. Changing a line's words changes its file name.

## Voice direction

| Character | Direction |
|---|---|
| NARRATOR | Low, slow, noir. A tired detective telling it after the fact. |
| ASH | Deep, quiet, controlled. Speaks rarely; every word costs him something. |
| DANNY | Younger and faster. Nervous energy, jokes when he's scared, guilty about the debt. |
| SARAH | Warm, steady. |
| MAYA | A 7-year-old girl: small, scared, brave. |
| VANE | Older, polished, British. Treats every threat like a business transaction. |
| KANE | Gravelly, matter-of-fact. A professional, nothing personal. |
| BRUTUS | Huge, very low and slow. |
| SILAS / MARLOWE | Cold professionals. Silas clipped and British; Marlowe soft-spoken, which makes it worse. |
| ROOK / WREN | The twins. Rook flat and patient; Wren quick and mocking. |
| PIKE | Fast-talking casino boss. |
| THUG | Any henchman: rough street voice. |

## NARRATOR (52)

| File | Line | Where |
|---|---|---|
| `narrator-kbspj4` | Calloway Street. Midnight. Rain. | M1 cutscene: The Night They Came |
| `narrator-eef51p` | The door came off its hinges before the second knock. | M1 cutscene: The Night They Came |
| `narrator-jr2fho` | A black car. A big man's hand on her shoulder. She didn't even scream. | M1 cutscene: The Night They Came |
| `narrator-1aqj03k` | The rain swallows the tail lights. One of them is broken. | M1 cutscene: Tail Lights |
| `narrator-oa5jac` | Pier 9. The Ferryman is moving cargo tonight. | M2 cutscene: The Ferryman |
| `narrator-16v2csf` | The Ferryman, flat on his back in the rain. | M2 cutscene: Down in the Rain |
| `narrator-1sjru2v` | Barricaded behind a fridge, bleeding, gun shaking in his hand. | M4 cutscene: The Confession |
| `narrator-1tk3g5o` | The Halvorsen roof. Searchlights. Rain. Nowhere left to run. | M4 cutscene: The Halvorsen Roof |
| `narrator-e2ns9q` | The Hollow Twins. Same night. Same train. | M5 cutscene: Same Night, Same Train |
| `narrator-148i7ot` | Rotor wash and rain. Vane's gunship rises over the edge of the roof. | M6 cutscene: The Gunship |
| `narrator-dl7ace` | A small face pressed to the glass as the helicopter climbs into the storm. | M6 cutscene: Maya at the Window |
| `narrator-3hj8wa` | Ash on the helipad in the rain, watching her lights vanish into the storm. | M6 cutscene: Maya at the Window |
| `narrator-11qufdf` | Ash on his knees in the wet grass, holding Maya like he'll never let go. | M7 cutscene: Home |
| `narrator-150cxwc` | A hospital room at dawn. She opens her eyes. | M7 cutscene: Home |
| `narrator-107qi72` | Two men walking out into the sunrise. No debts left. | M7 cutscene: Home |
| `narrator-1n2a93o` | ASH BRIDGE. LEDGER OF BLOOD | M7 cutscene: Home |
| `narrator-hnxvlp` | The End | M7 cutscene: Home |
| `narrator-s9segf` | They're coming up the hall. | M1 Blood on the Welcome Mat (entering an area) |
| `narrator-7d78u4` | Kane is loading her into the car. | M1 Blood on the Welcome Mat (entering an area) |
| `narrator-fqjqqe` | The study door bursts open. | M1 Blood on the Welcome Mat |
| `narrator-1orcj0k` | Full Focus. Mark them all: E or DEAD-EYE. | M1 Blood on the Welcome Mat |
| `narrator-1ilmpg5` | Rain hides your footsteps. The gate, or the rail spur: your call. | M2 Iron Rain (entering an area) |
| `narrator-138eb3w` | Pier 9 chop-shop. Somebody stripped a car tonight. | M2 Iron Rain (entering an area) |
| `narrator-1o9pbhc` | Sirens. Snipers on the stacks. | M2 Iron Rain (entering an area) |
| `narrator-26n7b` | Black car. Broken tail light. | M2 Iron Rain |
| `narrator-19tzb2n` | A pot boils over. Someone shouts for the bouncers. | M3 Neon & Velvet (entering an area) |
| `narrator-1s17ktl` | The band keeps playing. Nobody in the Velvet Room stops for gunfire. | M3 Neon & Velvet (entering an area) |
| `narrator-99pw8m` | Halvorsen tenements. Somebody already set it on fire. | M4 Sins of the Brother (entering an area) |
| `narrator-pico5f` | The lobby smells of gasoline. | M4 Sins of the Brother (entering an area) |
| `narrator-1uzabfe` | Doors kicked in. Vane's hitters are going room to room. | M4 Sins of the Brother (entering an area) |
| `narrator-1ebbroj` | Rain. A searchlight. Nowhere left to run. | M4 Sins of the Brother (entering an area) |
| `narrator-14lz7hm` | The roof stairs are at the west end of the hall. Danny follows you. | M4 Sins of the Brother (dialogue) |
| `narrator-15hxzrj` | Two green dots slide across the rain. One on Ash. One on Danny. | M4 Sins of the Brother (dialogue) |
| `narrator-1w8t273` | Ash tackles Danny over the edge onto the fire escape. Two rounds punch through the spot where they stood. A bullet clips Danny's leg. | M4 Sins of the Brother (dialogue) |
| `narrator-1ccoree` | Lot 9. Car 9's door is already open. | M5 The Midnight Freight (entering an area) |
| `narrator-fphg9x` | Car 9 is empty. A child's shoe on the floor. She was moved hours ago. | M5 The Midnight Freight |
| `narrator-myif3n` | A horn in the fog. The freight runs through the yard every few seconds. Don't stand on the middle track. | M5 The Midnight Freight |
| `narrator-vs650h` | Marble, glass and men with rifles. The glass breaks. | M6 Glass & Concrete (entering an area) |
| `narrator-1ni3x2a` | Security floor. Too many guns. That fuse box could change the odds. | M6 Glass & Concrete (entering an area) |
| `narrator-mjihnu` | Rotor wash and rain. A gunship rises over the edge of the roof. | M6 Glass & Concrete (entering an area) |
| `narrator-16263nf` | Shoot the FUSE BOX. In the dark, guards only see what their flashlights touch. Sneak up for a silent TAKEDOWN. | M6 Glass & Concrete |
| `narrator-18ka18f` | The roof stairs are in the observation room, west end. | M6 Glass & Concrete (dialogue) |
| `narrator-nulvr0` | Ash pulls one of the four pistols from his holster and puts it in his brother's hand. | M6 Glass & Concrete (dialogue) |
| `narrator-x3raq6` | The gunship spins down into the street. A fireball climbs the glass. | M6 Glass & Concrete (dialogue) |
| `narrator-1tuvatu` | Behind the fence, Vane's private helicopter lifts off. A small face presses against the window. | M6 Glass & Concrete (dialogue) |
| `narrator-1lbeg8v` | Vane's estate on the cliffs. Rain off the sea. | M7 The Final Ledger (entering an area) |
| `narrator-1xlnz5h` | Shoot the money tables and he can't pay for more men. | M7 The Final Ledger (entering an area) |
| `narrator-1oez7w2` | Only Danny can crack the vault. | M7 The Final Ledger (entering an area) |
| `narrator-bfdi3h` | She's right beside him. Mark the guards with DEAD-EYE. Don't hit her. | M7 The Final Ledger |
| `narrator-qhkvxt` | Ash holsters all four pistols. Danny keeps his on Vane. | M7 The Final Ledger (dialogue) |
| `narrator-1ljl1wi` | The car tears off into the rain. One tail light glows red. | In play |
| `narrator-1uu9sfk` | The fuel drums go up. Kane limps for the jetty. | In play |

## ASH (32)

| File | Line | Where |
|---|---|---|
| `ash-206hmg` | Four pistols. Two holsters. One red cap. | M1 cutscene: The Night They Came |
| `ash-15aa7j` | Hold on, baby girl. | M1 cutscene: Tail Lights |
| `ash-1yw8uhb` | We get her back. Together. | M4 cutscene: The Confession |
| `ash-b02cvm` | Vane Hall. Together this time. One more night. | M6 cutscene: Maya at the Window |
| `ash-1q4tbka` | Sarah, stay with me... They took Maya. They TOOK her. | M1 Blood on the Welcome Mat (entering an area) |
| `ash-26n7b` | Black car. Broken tail light. | M1 Blood on the Welcome Mat (dialogue) |
| `ash-151aquv` | Hold on, baby girl. I'm coming. | M1 Blood on the Welcome Mat (dialogue) |
| `ash-1mb86qj` | Where is she? | M2 Iron Rain (dialogue) |
| `ash-1vpqicv` | You'll talk again when I need you. | M2 Iron Rain |
| `ash-g5c9rb` | That was for my wife. | M2 Iron Rain |
| `ash-b1jqoy` | He's running for the water... | M2 Iron Rain (dialogue) |
| `ash-aeg764` | Not over, Ferryman. Not by a long way. | M2 Iron Rain (dialogue) |
| `ash-117zfrk` | The Velvet Room. Kane said the ledger lives here. | M3 Neon & Velvet (entering an area) |
| `ash-kwb1sc` | My brother's debt. Who holds it? | M3 Neon & Velvet (dialogue) |
| `ash-11650yf` | Where is my brother? | M3 Neon & Velvet (dialogue) |
| `ash-17z7b2p` | And my daughter? | M3 Neon & Velvet (dialogue) |
| `ash-1o2a7b1` | Danny... what did you do? | M4 Sins of the Brother (entering an area) |
| `ash-if7x0y` | They took my little girl, Danny. | M4 Sins of the Brother (dialogue) |
| `ash-vwfxa0` | Where is it? | M4 Sins of the Brother (dialogue) |
| `ash-yg82t7` | Nothing is going to happen to you. We're getting her back. Both of us. | M4 Sins of the Brother (dialogue) |
| `ash-3lmqhq` | DOWN! | M4 Sins of the Brother (dialogue) |
| `ash-1ylc097` | Vane's erasers. Twins. They don't miss twice. | M4 Sins of the Brother (dialogue) |
| `ash-1wgr54q` | Then that's where we go. | M4 Sins of the Brother (dialogue) |
| `ash-5l22es` | Then I'll need more bullets. | M5 The Midnight Freight (dialogue) |
| `ash-umegbx` | Can you stand? | M6 Glass & Concrete (dialogue) |
| `ash-11q44o9` | Then we go up. Together. | M6 Glass & Concrete (dialogue) |
| `ash-376m83` | NO! | M6 Glass & Concrete (dialogue) |
| `ash-1fd7y40` | Then we finish this. All of it. | M6 Glass & Concrete (dialogue) |
| `ash-1y19pt8` | You can't afford it. | M7 The Final Ledger (dialogue) |
| `ash-17emzhb` | I'm here, baby. I've got you. It's over. | M7 The Final Ledger (dialogue) |
| `ash-st8jpc` | No more debts. Not for anyone. Not even them. | M7 The Final Ledger |
| `ash-ixrec7` | Let them all pay. Every last name. | M7 The Final Ledger |

## DANNY (23)

| File | Line | Where |
|---|---|---|
| `danny-bphvw2` | Every judge. Every cop he owns. I thought it would make us even. | M4 cutscene: The Confession |
| `danny-12i80c9` | Stay back! I've got a gun! | M4 Sins of the Brother (entering an area) |
| `danny-yuav6p` | Ash? Oh God. Ash. I heard what they did at your house. I'm sorry. I'm so sorry. | M4 Sins of the Brother (dialogue) |
| `danny-fqxtda` | It was never about the money. I lied to you. I took something from Vane. His ledger. Every judge, every cop he owns. | M4 Sins of the Brother (dialogue) |
| `danny-1noa63s` | I thought it would make us even. I thought he'd come for me. Not her. | M4 Sins of the Brother (dialogue) |
| `danny-4qpi` | Somewhere he'll never look. I'll show you. But we have to get off this building. Now. | M4 Sins of the Brother (dialogue) |
| `danny-15aage9` | Fire escape. North side. Go, go! | M4 Sins of the Brother (dialogue) |
| `danny-1ax1vo2` | Ash, wait. Take this. Union Station, locker 117. The ledger is inside. If anything happens to me... | M4 Sins of the Brother (dialogue) |
| `danny-bmjeb1` | ...Ash. Your chest. | M4 Sins of the Brother (dialogue) |
| `danny-40a1fp` | Who the hell were they? | M4 Sins of the Brother (dialogue) |
| `danny-4tdx97` | The ledger... it has a page on them. Thursday freight. The railyard. Lot 9. | M4 Sins of the Brother (dialogue) |
| `danny-4mv30o` | The ledger says the Thursday freight loads at Lot 9. I can't walk on this leg. I'll keep the engine running. | M5 The Midnight Freight (entering an area) |
| `danny-1plp272` | I don't KNOW where it is! | M6 Glass & Concrete (entering an area) |
| `danny-1cjrscs` | Ash... you came. You actually came. | M6 Glass & Concrete (dialogue) |
| `danny-a0shcm` | They took my shoes, not my legs. Give me a gun. | M6 Glass & Concrete (dialogue) |
| `danny-12dxwv0` | She's here, Ash. Vane's moving her tonight. The roof. | M6 Glass & Concrete (dialogue) |
| `danny-lhajyz` | Ash! The other pad! | M6 Glass & Concrete (dialogue) |
| `danny-1yex2yz` | We'll get her back. Together this time. I swear it. | M6 Glass & Concrete (dialogue) |
| `danny-1bnmv69` | Ready when you are, brother. | M7 The Final Ledger (entering an area) |
| `danny-32g3oo` | I stole his ledger once. I can open this in my sleep. | M7 The Final Ledger (entering an area) |
| `danny-zoe7f` | And the ledger? Every judge and cop he owns is in that book. | M7 The Final Ledger (dialogue) |
| `danny-1tc6x5e` | Got your back, brother! | In play |
| `danny-1c9tjxj` | Told you. In my sleep. | In play |

## MAYA (2)

| File | Line | Where |
|---|---|---|
| `maya-jtdqd3` | ...Dad? | M7 cutscene: The Ledger King |
| `maya-1bid5ch` | DAAAD! | M1 Blood on the Welcome Mat |

## VANE (8)

| File | Line | Where |
|---|---|---|
| `vane-132s7m5` | Everything has a price, Mr. Bridge. What's hers? | M7 cutscene: The Ledger King |
| `vane-f0zmg5` | You have my ledger. I have your brother. Come up, Mr. Bridge. Everyone does, eventually. | M6 Glass & Concrete (entering an area) |
| `vane-1slblnp` | Accounts payable, gentlemen. Fifty thousand a head. | M7 The Final Ledger (entering an area) |
| `vane-1blfa7` | Everything has a price, Mr. Bridge. Name yours. | M7 The Final Ledger (dialogue) |
| `vane-hlidin` | ...Keep the change, Mr. Bridge. | In play |
| `vane-2n53y8` | Then let's settle the account. | In play |
| `vane-1j9j5kj` | Marcus Kane. Paid in full. | In play |
| `vane-abz4u7` | The twins. Paid in full. | In play |

## KANE (3)

| File | Line | Where |
|---|---|---|
| `kane-va8zu0` | Nothing personal, Bridge. I just move the cargo. | M2 cutscene: The Ferryman |
| `kane-1gjoe70` | Already sold up the line. The Velvet Room keeps the ledger. Ask your brother. He knows the books better than anyone. | M2 Iron Rain (dialogue) |
| `kane-11dob4z` | Drop the cargo on him! | In play |

## BRUTUS (1)

| File | Line | Where |
|---|---|---|
| `brutus-1dpsibb` | Mr. Pike is not taking visitors. | M3 cutscene: Brutus |

## ROOK (4)

| File | Line | Where |
|---|---|---|
| `rook-hit6tb` | Nowhere to run on a train. | M5 cutscene: The Hollow Twins |
| `rook-f1crvu` | ...Wren? | M5 The Midnight Freight (dialogue) |
| `rook-uuthv6` | The tower. Top floor. Where he counts his money. You'll never reach her. | M5 The Midnight Freight (dialogue) |
| `rook-3z3kqq` | WREN! | In play (M5, when the other twin falls) |

## WREN (4)

| File | Line | Where |
|---|---|---|
| `wren-pxf51p` | You ran last time, Bridge. | M5 cutscene: The Hollow Twins |
| `wren-exrlpl` | ...Rook? | M5 The Midnight Freight (dialogue) |
| `wren-1eahxux` | He keeps the girl in the tower... top floor... where he counts his money. | M5 The Midnight Freight (dialogue) |
| `wren-3viekh` | ROOK! | In play (M5, when the other twin falls) |

## PIKE (5)

| File | Line | Where |
|---|---|---|
| `pike-k8bfl3` | Brutus! Keep him away from me! | M3 Neon & Velvet (entering an area) |
| `pike-bci3vg` | Don't shoot! Please! I just keep the numbers! | M3 Neon & Velvet (dialogue) |
| `pike-y33r42` | Vane. Augustin Vane. Your brother didn't just owe him money. He stole Vane's ledger. | M3 Neon & Velvet (dialogue) |
| `pike-1lepifj` | The Halvorsen tenements, east side. Vane sent hitters tonight. You might beat them there. | M3 Neon & Velvet (dialogue) |
| `pike-vt4e3y` | Off the books. Thursday freight, the railyard. That's all I know, I swear. | M3 Neon & Velvet (dialogue) |

## POLICE (1)

| File | Line | Where |
|---|---|---|
| `police-1vsayze` | ...shots fired on Calloway Street... all units... | M1 Blood on the Welcome Mat (dialogue) |

## THUG (2)

| File | Line | Where |
|---|---|---|
| `thug-1g6clue` | Four guns, Bridge? | M4 Sins of the Brother (dialogue) |
| `thug-qoaf0b` | We brought eight. | M4 Sins of the Brother (dialogue) |
