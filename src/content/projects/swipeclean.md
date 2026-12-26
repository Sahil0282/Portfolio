---
title: SwipeClean
order: 5
side: true
accent: '#e5484d'
question: Which photos can go?
summary: An iPhone app that clears out your photos one swipe at a time. Left keeps, right deletes, and nothing is gone for good.
year: '2026'
kind: Side project
credit: Built for my own iPhone
proof:
  value: 0 uploads
  label: it has no network code at all
role: Everything, from the swipe itself to the photo library code and the tests.
stack:
  - Swift 6
  - SwiftUI
  - PhotoKit
  - AVFoundation
  - Swift Charts
  - Swift Testing
links:
  - label: Watch the demo
    href: https://drive.google.com/file/d/1vQis8uDe4yXVxnL7DDydzr-65csXcX5I/view
    note: 50 seconds, recorded on an iPhone with sample photos.
metrics:
  - value: '0'
    label: photos leave the phone
    note: no network code, no tracking
  - value: '29'
    label: tests, all on sample data
  - value: 30 days
    label: to get a photo back from Recently Deleted
phones:
  - src: ../../assets/projects/swipeclean-swipe.png
    alt: SwipeClean showing one photo as a card, with buttons to keep it, undo, or delete it.
  - src: ../../assets/projects/swipeclean-skip-event.png
    alt: Skipping an event. Photos taken together are grouped by day, and four of them are kept at once.
  - src: ../../assets/projects/swipeclean-bin.png
    alt: The Bin, holding three photos that add up to 7.8 megabytes, with one button that moves them to Recently Deleted.
phonesCaption: One photo at a time, a whole event at once, and a Bin before anything goes.
plate:
  bg: '#1c1c1e'
  fg: '#ffffff'
pipeline:
  - step: Swipe
    detail: The card leaves at the speed of your finger, and the next one is ready underneath.
  - step: Skip the event
    detail: Photos with less than five hours between them count as one event, which you can keep in one go.
  - step: Check the Bin
    detail: Deleted photos wait there with their total size until you confirm.
  - step: Let iOS ask
    detail: iOS confirms once more, then keeps them in Recently Deleted for about 30 days.
description: SwipeClean, an iPhone app by Sahil Dhawane that clears out photos one swipe at a time, with a safe Bin, event skipping and no network code.
---

## The problem

My iPhone's storage was full, and the apps that clean up photos charge a subscription. So I built my own.

## My role

Side project, built on my own for my own phone.

## Approach

Deleting photos is scary, so the app is careful in three places. A deleted photo first waits in a Bin. Nothing leaves the Bin until you confirm. Then iOS asks again, and still keeps the photo for about 30 days.

The other half is speed. Going through thousands of photos only works if each one takes a moment, so a swipe is decided by where the card would coast to, not only by where your finger stopped. If you flick back towards the middle, it takes that as a change of mind.

Some photos belong together. Any with less than five hours between them count as one event, so a party that runs past midnight stays whole and can be kept in one go.

## Result

It does what I built it for, without a subscription, an account or a single photo leaving the phone. It needs iOS 26 and isn't on the App Store.
