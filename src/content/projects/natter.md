---
title: Natter
order: 4
side: true
accent: '#c2410c'
question: How does a message feel instant?
summary: A real-time one-to-one messenger for the web and Android, built with Flutter and Firebase. I started it to learn Flutter, then rebuilt it properly.
year: '2026'
kind: Side project
credit: Built while learning Flutter
proof:
  value: 66 tests
  label: 38 on the app, 28 on who may read what
role: Everything, from the Flutter app to the Firestore data model and its security rules.
stack:
  - Flutter
  - Dart
  - Firebase Auth
  - Cloud Firestore
  - Provider
  - GitHub Actions
links:
  - label: Live demo
    href: https://natter-chat-delta.vercel.app
    note: Create an account, then search for a friend’s username.
  - label: Source on GitHub
    href: https://github.com/Sahil0282/flutter_chat_app
metrics:
  - value: '28'
    label: tests on its security rules
    note: run against the Firebase emulator
  - value: '38'
    label: tests on the app itself
  - value: 1 document
    label: read per chat to draw the whole list
cover:
  src: ../../assets/projects/natter-desktop.png
  alt: Natter on a laptop in dark mode, with the list of chats beside an open conversation that shows a reply, two reactions and a Seen receipt.
  caption: On a wide screen the chats sit beside the conversation.
  label: natter
  tone: dark
phones:
  - src: ../../assets/projects/natter-phone.png
    alt: The same conversation in Natter on a phone, in light mode.
plate:
  bg: '#fbd3bb'
  fg: '#4a1804'
pipeline:
  - step: Show it at once
    detail: The message appears the moment you press send, marked “Sending…”.
  - step: Write once
    detail: One batched write saves the message and updates the chat’s summary, so the two can never disagree.
  - step: Let the server decide
    detail: Firestore’s rules check who is writing, to which chat, and exactly which fields changed.
  - step: Tell both sides
    detail: Live listeners turn “Sending…” into “Sent”, then “Seen”.
description: Natter, a real-time one-to-one messenger built with Flutter and Firebase by Sahil Dhawane, with tested security rules, typing and seen receipts, and a live demo.
---

## The problem

I wanted to learn Flutter by building something real. A chat app looks simple and isn't: messages have to feel instant on a slow connection, two people have to see the same thing, and nobody else may see any of it.

The first version is from January 2026. In December I rewrote the whole app and gave it a name.

## My role

Side project, built on my own: the app, the data model, the security rules and both sets of tests.

## Approach

The app never waits for the server to show you what you did. Your message appears straight away, marked “Sending…”, and changes to “Sent” when the server confirms it.

A chat's last message, unread counts, read markers and typing flags live together in one small summary. The list of chats reads one document per chat instead of every message, and a long conversation loads its newest 40 messages first.

Privacy is enforced on the server, not in the app. Only the two people in a chat can read or write it, nobody can send as someone else, and an email address can't even be stored in a public profile.

## Result

It runs on the web and Android, with replies, reactions, editing within 15 minutes, delete for everyone, typing, and online status. All 66 tests run on every push.

It has limits. Chats are one-to-one and text only, because pictures and push notifications need Firebase's paid plan.
