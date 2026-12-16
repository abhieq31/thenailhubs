# The Nail Hubs

The booking desk for a nail salon in Ankleshwar: a visitor picks a service and a free slot, and Postgres refuses any second booking that overlaps it. The try-on paints colour on a hand in the browser and never uploads the camera.

**Live:** [thenailhubs.vercel.app](https://thenailhubs.vercel.app) · [Try-on](https://thenailhubs.vercel.app/try-on)

![Homepage: book a slot, or try colours on your own hand](docs/home.png)

## Quickstart

```bash
npm install
npm run dev    # http://localhost:3000
npm test
```

It runs with no keys. Booking answers “not configured” and the sheet hands the same picks to WhatsApp. To point it at a database, follow [SETUP.md](SETUP.md). Copy `.env.example` to `.env.local`.

## How it works

Slots are proposed in [`lib/availability.js`](lib/availability.js) (service length, 10-minute gap, 30-minute lead, 30 days ahead, salon clock in `Asia/Kolkata`). The guarantee is the exclusion constraint in [`supabase/schema.sql`](supabase/schema.sql): two confirmed appointments on the same day cannot overlap, including two requests at once.

[`/try-on`](app/try-on/page.js) loads MediaPipe hand tracking in the browser and draws on a canvas. Missing Instagram or Google keys leave the embeds and the written client notes in place. A down database does not blank the page.

## Limitations

- The confirmation ID is the only key for viewing, moving, or cancelling a booking. Anyone who has it can do those things. The lookup also returns the phone number stored on that row.
- Rate limits live in the memory of one server instance. They slow casual repeats. They are not a firewall, and they trust the first address in `x-forwarded-for`.
- Suggested times sit on a fixed grid (duration + buffer). A gap smaller than that step can stay empty even when the clock would allow a start.
- The try-on needs a camera (or a photo) and a browser that can run the model. It colours the nails it sees. It does not generate a new picture.
- Instagram posts and the Google score appear only when those keys are set. Until then the page shows the profile embed and a handful of written notes, not a live rating.
- “Add to calendar” uses Asia/Kolkata. The salon’s hours in the repo are 11:00–18:00, all week.

## License

[MIT](LICENSE) © Abhi Patel
