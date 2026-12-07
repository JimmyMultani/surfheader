---
title: Request and response headers
description: Add, remove, and change the headers sent to servers and received by pages.
sidebar:
  order: 2
---

Each profile has a **Request headers** tab, for headers the browser sends to servers, and a **Response headers** tab, for headers the page receives back. The number next to each tab counts the rows that are turned on and have a name.

## Add a header

1. Select a profile, then open **Request headers** or **Response headers**.
2. Choose **+ Add request header** (or **+ Add response header**).
3. Enter the header name. Common names are suggested as you type.
4. Enter the value.

The change applies as soon as you type. There's no save button.

Use the switch at the start of a row to turn that header off without deleting it.

## Remove a header

Leave the value empty to remove the header from the request or response. The row shows **Removes header**.

To send the header with an empty value instead, open the row's **⋯** menu and check **Send empty value**.

## Append instead of replace

By default a row replaces any existing value. To add to the existing value instead, open the row's **⋯** menu and check **Append to existing value**.

Response headers can always be appended to. Browsers only allow appending to some request headers, such as `Accept`, `Cookie`, `User-Agent`, and `X-Forwarded-For`. For other request headers the row replaces the value and shows **Replaces: can't append to this header**.

## Organize rows

Open a row's **⋯** menu to:

- **Add comment** to note what the header is for.
- **Duplicate** the row.
- **Move up** or **Move down**. You can also drag the handle at the start of the row.
- **Delete** the row. A notice lets you **Undo** for a few seconds.

If several rows set the same header, the lowest row in the list wins. Header names aren't case-sensitive, so `x-debug` and `X-Debug` count as the same header.

## Rows that are ignored

A row is skipped, and marked with a warning, when:

- The name contains characters headers can't use. Names can contain letters, digits, and ``!#$%&'*+-.^_`|~``.
- The value contains a line break.
