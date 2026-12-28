# Design notes

**Idea.** Zeus manages stock as ranges of numbers, so the page draws everything that spans a range the same way: years of work, stock batches and the example lots. Bars always share one axis.

- **Type:** Sofia Sans Extra Condensed for headings and numbers, because its narrow, heavy figures read like race bibs. Sofia Sans for text. Nanum Pen only for the handwritten sample. All three use the SIL Open Font License (`fonts/OFL.txt`).
- **Colour:** white ground, night `#001524`, petrol `#15616d`, orange `#ff7d00`. Each project has its own full-width field of colour.
- **Colour roles:** in the timeline, orange is Paraguay Marathon Club, petrol is Aguara and light blue is the university.
- **Motion:** the timeline draws once on load. Everything else moves only when someone uses it.
- **Not used:** card grids, shadows, gradients, decorative icons.
- **Data:** both demos and the three-stage example use fictional numbers and say so.
