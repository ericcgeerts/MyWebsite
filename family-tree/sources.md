# Family tree research notes

Last updated: December 23, 2026

This folder keeps the research behind [/family-tree.html](https://ericconnelly.me/family-tree.html), so a person or an AI agent can pick it up again.

- `people.json` holds the people, relationships, confidence levels and sources. The page draws itself from this file.
- `sources.md` (this file) covers what was found, how strong it is, and what is still open.

## Rules for editing

1. **This repo and site are public.** Show living people by first name only. Don't add their birth dates, locations, health, contact details or family disputes.
2. Don't add children who may be minors.
3. Don't add anything taken from private email or messages. Larry's business card is the one exception.
4. Every new person needs at least one source in `people.json`.
5. Cards show a short `tag` with nationality or something notable, then the years in `dates`. Full dates go in `born` and `died`. Leave all three date fields empty for living people.
   Children who aren't on the tree go in a union's `others` list, but only if they have died.
6. Use `status` honestly:
   - `confirmed`: an obituary, a grave page with family links, or first-hand family knowledge
   - `likely`: several clues agree, but no direct record has been seen
   - `unverified`: a suggestion nobody has checked
7. Grave pages, WikiTree and Ancestry trees are written by volunteers. Treat them as leads until a birth, marriage, death or census record backs them up.

## What was found

### Larry Connelly's family

- Larry's [2012 obituary](https://www.eganfuneralhome.com/larry-connelly/) is the anchor. It gives his death as September 20, 2012, aged 81. It names Eleanor and Violet as his late wives, Valerie Wren as his partner, and his children and grandchildren.
- The obituary also lists Keren as a daughter and Aislyn as a grandchild. Eric says they are Valerie's daughter and granddaughter, so they aren't on the tree.
- Eric supplied which children belong to which wife. Violet was the mother of Nancy and Mary. Eleanor was the mother of Kelly and Tracey.
- Larry's business card names him as President of EM Plastics & Electric Products Limited, 430 Norfinch Drive, Downsview. The company was [incorporated in 1967](https://www.can1business.com/en/company/Inactive-Amalgamated/Em-Plastic-Electric-Products-Limited) and [still operates](https://ca.linkedin.com/company/em_plastic_electric). Nothing found says whether he founded it or when he ran it.
- Eric's Ancestry tree gives Larry's death as August 20, 2012. The obituary says September 20, so use September.

### Violet

- Eric said she died long before Eleanor.
- A [Violet Connelly, 1932–1958](https://www.findagrave.com/memorial/215872766/violet-connelly), is buried in Section 6 of Holy Cross Cemetery, Thornhill. The obituary gives the same cemetery for Larry's burial.
- On December 23, 2026, Eric said to trust the graves, so she is marked `confirmed`. A record naming Larry as her husband, and her maiden name, would still be worth finding.

### Eleanor Deloris LeMee

- Eric's Ancestry tree had her as "Eleanor Delores", died June 7, 1988. "Delores" was her middle name, not her surname.
- Two separate Ancestry trees list her as a child of Alphonse LeMee and Ila Marie Rowntree. One calls her "Eleanor LeMee Connelly" and the other "Eleanor Deloris LeMee". Their titles are "chouinard Family Tree" and "Joseph & John Fountain & Descendants".
- Eric recognized the LeMee surname.
- Her parents' grave pages don't list her as a child. They list Ronald and a baby girl who died in 1934.

### LeMee line (Halifax, then Toronto)

- [Alphonse](https://www.findagrave.com/memorial/276495213/alphonse-lemee) links to his parents, John E. LeMee and Margaret Fisher, and to six siblings.
- His death in October 1969 is given as the 21st in one Ancestry record and the 30th in another tree.
- [John E.](https://www.findagrave.com/memorial/285960048/john_e-lemee) was born in 1865 according to his grave page. [WikiTree](https://www.wikitree.com/wiki/Lem%C3%A9e-14) says about 1870, and notes that census ages disagree. It cites his 1887 marriage record, which names his father as William.
- The 1887 marriage record, transcribed on WikiTree, names Margaret Fisher's parents as William and Sarah.
- **Fisher and Greene parents, found December 23, 2026.** An [1865 marriage at St. Mary's, Halifax](https://ngb.chebucto.org/Parish/oc-halifax-rc-nfld-marriages1830-1900-oc.shtml) (number M98, November 5) joins William James Fisher, born in Halifax to Joseph Fisher and Elizabeth Lyndsay, and Sarah Green, born in Placentia, Newfoundland, to John Green and Mary Miller. It fits [Sarah Greene Fisher's grave page](https://www.findagrave.com/memorial/288430154/sarah-fisher): the same names, a Newfoundland birth, life in Halifax, a Catholic cemetery, and a first child born in 1866. One mismatch: the grave page says St. John's, not Placentia. The parents are marked `likely` because this is a transcription and the match is by name.
- The same list has a sister, Margaret Green, daughter of John Green and Mary Ann Miller of Placentia, who married Thomas McCready on November 14, 1878.
- [Point Verde](https://epe.lac-bac.gc.ca/100/205/301/ic/cdc/placentia/pntvrd.htm), beside Placentia, was settled by John and Robert Green, Quakers of American Loyalist background, who bought it in 1803. Sarah's father could be a son or grandson. No record links them yet.
- Checked with no match: the Argentia baptisms for 1838 to 1845. Placentia's own surviving baptisms start later, so Sarah's 1842 baptism may be lost.
- [William LeMee](https://www.wikitree.com/wiki/Lem%C3%A9e-15) died on December 29, 1917. WikiTree suspected the Halifax Explosion but wasn't sure the death record was his. The official [Remembrance Book data](https://data.novascotia.ca/resource/5rdj-x7jn.json?$q=lemee) settles it. It lists William Lemee, 73, a cobbler who died at home on that date "from effects of the Explosion".
- The [Nova Scotia Archives entry](https://archives.novascotia.ca/remembrance/list/?ID=941) adds his address, 49 Maynard Street, and children Blanche, Emma and George. Blanche is also on the family headstone at Camp Hill, which ties the two records together. The Halifax Relief Commission has a claim file, number 744.
- Occupations and French ancestry come from the 1881 and 1901 censuses, transcribed on WikiTree. John E. was a sailmaker and William a shoemaker.

### Rowntree line (Cumbria, then Toronto)

- Grave pages link each step: [Ila](https://www.findagrave.com/memorial/273323653/ila-marie-lemee), [Elijah](https://www.findagrave.com/memorial/66364228/elijah-rowntree), [David](https://www.findagrave.com/memorial/66363516/david-rowntree), then [John](https://www.findagrave.com/memorial/164208636/john-rowntree) and [Mary Bell](https://www.findagrave.com/memorial/97335263/mary-rowntree).
- David's brother [Joseph](https://www.findagrave.com/memorial/66938731/joseph-rowntree) built the mills that [Rowntree Mills Park](https://www.emeryvillagevoice.ca/Yesterday-and-Today--River-Bend---Rowntree-Mills-Park) is named after. A [local history](https://emeryvillagevoice.ca/Yesterday-and-Today--Rowntree-Family) says the mill owner came from Cumbria and married Ann McGhee. The grave page matches on both points.
- David's horses, brickyard and house come from the [cemetery's story about him](https://www.mountpleasantgroup.com/node/665) and his grave page. The story says he lived on his father's 100 acres in Etobicoke, then got 200 of his own.
- The same story confirms Elijah and Elisha were twins and says Elijah inherited the homestead. It gives his birth year as 1897. That looks like a slip for 1878, the year on his grave.
- Exact dates for [Elijah](https://www.ancestry.com/genealogy/records/results?firstName=elijah&lastName=rowntree) and [Sarah Rossiter](https://www.ancestry.com/genealogy/records/results?firstName=sarah&lastName=rossiter&birthYear=1840) come from Ancestry compiled records and match the years on their graves. Elijah's record names his mother as Sarah Lee, but his grave page and the dates point to Sarah Rossiter. Sarah Lee died in 1864.
- Ancestry gives David's birth as December 23, 1819. The tree uses December 4, from his grave page. Ancestry also has a Joseph Rowntree born August 14, 1816, but his father is Thomas, so that date wasn't used.
- [*The Rowntree Book*](https://vitacollections.ca/ogscollections/2734362/data) (1985, 221 pages) covers John's descendants. The text isn't online. Its subject list includes a Davis family, so it may name Lulu's parents.
- The [Etobicoke Historical Society](https://www.etobicokehistorical.com/rowntree-family.html) also covers John and Joseph.
- The [1885 county history](https://historyoftoronto.ca/history/bios/yorktwpwry) confirms David's birth in Cumberland, his arrival in 1832 and both marriages. It says he owned 90 acres by then and that Sarah Rossiter was born in England. Her Ancestry record says Ontario, so treat its exact dates with some care.
- Joseph's headstone gives his age as 64 years, 10 months and 18 days, which puts his birth in mid-July 1816.
- **A lead on John's parents, not proven.** WikiTree has a [Rowntree family of Lanercost](https://www.wikitree.com/wiki/Category:Lanercost,_Cumberland), the parish where John is buried. It includes a John Rowntree (1746–1803) and a Jane Richardson Rowntree, born about 1750. They could be his parents. His 1790 baptism in the Lanercost register would settle it.
- This isn't known to be the same family as the Rowntree's chocolate makers of York.

### Connelly and Malone line (Glasgow, then Ontario; likely)

- Eric's Ancestry tree has John Connelly and Margaret Malone as Larry's parents. The tree cites no record for this.
- Another member's tree, "McIntosh / Masterman Family Tree", also has a Larry Connelly who died in Peel, Ontario, along with a Francis Connelly.
- Ancestry previews show a John and Margaret, both born in Scotland, in the 1921 and 1931 Canadian censuses. The spelling there is "Connely" or "Conlley".
- [John, 1889–1953](https://www.findagrave.com/memorial/285249748/john-connelly), and [Margaret, 1888–1975](https://www.findagrave.com/memorial/285249763/margaret-connelly), are both buried at Mount Hope Cemetery, Toronto.
- Ancestry's compiled records name [John's parents](https://www.ancestry.com/genealogy/records/john-connelly-24-475gq3) as Francis Connelly and Alice Logan, and [Margaret's parents](https://www.ancestry.com/genealogy/records/margaret-malone-24-23bglsh) as Edward Malone and Margaret Muldoon.
- "Probably Irish" rests on the surnames Connelly, Malone and Muldoon and on Glasgow's large Irish population. No Irish-born ancestor has been found yet.
- Margaret Malone's grave says 1888 and Ancestry says September 28, 1889. The tree uses the grave.
- **Possible Irish link, not proven.** The 1881 census has an [Edward Malone](https://findmypast.com.au/1881-census/edward-malone-0028057156), 29 and born in Ireland, in Camlachie, Glasgow, with his wife Margaret, 29 and born in England. Their children were Catherine, Hugh and Patrick. Margaret's later birth would fit. But the same census has an unmarried [Margaret Muldoon](https://findmypast.com.au/1881-census/margaret-muldoon-0028022307), 21 and born in Ireland, in nearby Bridgeton. She could be the mother instead. The couple's marriage record would settle it.
- John Connelly and Rose Ann Marne, as Francis's parents, are only an Ancestry suggestion.

## Open questions

- When were Eleanor and Mary born? No public source found.
- Which of Larry's children is Jennifer's parent? She is listed as a grandchild in the obituary.
- What was Violet's maiden name, and does her marriage record name Larry?
- Does a 1931 census page list Larry, or an older sibling, with John and Margaret?
- Was Sarah's father one of the Greens of Point Verde?
- Were John Rowntree's parents the John and Jane of Lanercost on WikiTree?
- Which Connelly, Malone or Muldoon came over from Ireland, and from where?
- Who were Lulu Davis's parents? Try *The Rowntree Book*.
- When did Mary die?

## Where to look next

- **Ancestry (needs a paid membership):** Eleanor's obituary in the "Canada, Obituary Collection", which names Larry as her husband. Also the 1931 census page for John and Margaret, and Alphonse and Ila's Ontario marriage record.
- **FamilySearch (free account):** Ontario marriages, the 1790 baptism of John Rowntree at Lanercost, Placentia church records, and Nova Scotia births, marriages and deaths.
- **Nova Scotia Archives (free):** William LeMee's 1917 death certificate, and his notice in the Halifax Herald, December 31, 1917, page 5.
- **Toronto Reference Library:** *The Rowntree Book*, call number 929.2 Rowntree -M 1985.
- **ScotlandsPeople (paid per record):** the marriage of Edward Malone and Margaret Muldoon, and Margaret's 1888 or 1889 birth. Also the marriages of John Connelly and Margaret Malone, and of Francis Connelly and Alice Logan.
- **Holy Cross Cemetery, Thornhill:** the office can confirm who shares Larry's plot.
