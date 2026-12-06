# Whalelet

Whalelet means “little whale” and takes its name from Xiaojing (小鲸), the project's first character.

A local AI companion framework showcase and architecture reference. The offline demo follows Mallow Quill, a fictional mapmaker who archives imaginary islands. It runs a scripted scene that shows how a companion can keep one identity across conversations and background activities.

## Run the scene

Use Node.js 22.13 or newer. The demo uses the Node.js standard library and runs offline without installation or credentials.

```sh
node demo.mjs
node --test demo.test.mjs
```

Watch a simulated message enter the companion's context, then see a mock transport acknowledge a reply. An idle heartbeat gives Mallow a chance to browse a simulated phone card. The next message draws on both the earlier conversation and the observed card. The demo prints the source of each memory and the final delivery state.

## Architecture

- **One character across surfaces.** The character card, conversation, memories and activity state belong to the same companion.
- **One pipeline for incoming information.** User messages and observations use the same event shape and retain their origin. Only attributed user text becomes a claim about the user. Observations remain available as observations.
- **Heartbeat opportunities.** An idle heartbeat lets the character choose whether to browse or rest. A pending message takes priority, and a finished activity leaves a record that later conversation can use.
- **Autonomous browsing as a capability.** The full framework design treats phone browsing as one way for the character to gather observations. This demo uses an in-memory phone adapter that returns a fictional card, so the flow can be studied without a device.
- **Delivery evidence.** A proposed reply enters conversation history once the transport acknowledges it. The tests cover accepted and unconfirmed delivery states.

The reply generator and activity choice are deterministic. Everything in the demo is synthetic, including the character, dialogue, phone content and delivery receipts. The showcase is updated at milestones.

**Author** Waller-Shaun（喝水也发胖）

See [the MIT license](LICENSE) and the [third-party notices](THIRD-PARTY-NOTICES.md).
