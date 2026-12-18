# Audience preview

This is a small frontend app for practicing Angular. It fetches the number of records corresponding to filters the user enters, without the need to click an additional button to refresh the screen. The records are synthetic data, and in this fictional business context, they refer to people -- the audience for a marketing initiative. Stack: Angular 22, signals, RxJS, Reactive Forms, Vitest.

There is no actual backend service. Network delay, jitter, server errors, data and functionality are reproduced by a mock contained in the web application itself.

![Screenshot: filters and the resulting audience count by region](docs/screenshot.png)

## Relevant design points

### Input-output UI consistency: `switchMap` vs `mergeMap`

The "naive" approach to request handling for this kind of application corresponds to the behavior of `mergeMap`, from `rxjs`. This operation is conceptually simpler, but it accepts answers to stale requests. This can cause a stable inconsistency on screen. For example:

```text
send request A => send request B => receive and accept response B => receive and accept response A
```

would result in a form corresponding to request B, but a data display with information from response A, until the user changes the form fields again to trigger another request. This is not rare in networks with considerable jitter.

A simple way to solve this is to cancel older requests when a new one is made, or at least ignore stale responses. This can be achieved with `switchMap`.

### Application state

The web application has five main states:
- Loading: The app is waiting for a request to be answered by the server. Screen shows no data.
- Regular data: The last request has been successfully answered, and the app is showing its results.
- Empty: Special case of "regular data". The user is informed that the count corresponding to the filters is zero.
- Error: The server returned an error. The user has the options to retry the same combination of filters.
- Debounce: Short period right after a form field gets changed by the user. The data displayed is still the same as the last state.

### Why validate on the frontend and backend, not just one of them?

#### Why validate on the frontend: specific feedback to the user

It is not uncommon for backend services to not send detailed feedback on invalid user input. Thus, the client application becomes the place for that.

#### Why validate on the backend: security

The client application is not the only way to access backend services, thus it cannot be used to guarantee anything about the data arriving at the servers.

#### Downside: DRY principle

Input validation thus ends up duplicated, and can drift apart. This can be solved by, for example, sharing logic at build time, or at operation time, by fetching.

## Install

Node version: 24.15+

```bash
npm ci
```

App opens at http://localhost:4200.

## Run

```bash
npm start
```

## Test

```bash
npm test
```