# Scripts

## create-event.ts

```
pnpm run db:create-event --slug <event slug> --name <event name>

Example usage:
pnpm run db:create-event --slug yvrhcf2027 --name "Vancouver Hot Chocolate Fest 2027" --starts-on 2027-01-19 --ends-on 2027-02-14
```

Create an empty event. (In lieu of an admin UI.)

## import-festival-data.ts

```
pnpm run db:import --force --event-slug <event slug> --file <path/to/data.json>
```

Import festival JSON (replaces data for **one** event only). When --force is passed, this script will delete vendors (and cascaded drinks, etc.) for the given event only, then insert the new data from the JSON file.

If an event with <event slug> exists in the DB already, it will use that event. Otherwise, it will create a new event to import data into.

Optional: --event-name, --event-starts-on (YYYY-MM-DD), --event-ends-on (YYYY-MM-DD) when creating a new event.

> [!CAUTION]
> DANGER: This is a destructive script! It will delete all vendor & drink data for the event, prior to importing new data.

## scrape-hotchocolatefest.ts

```
pnpm run data:scrape -- --output <path/to/data.json>

Options:
--output is optional; default: data/hotchocolatefest-vendors-and-drinks.json
```

Scrape vendors and drinks from hotchocolatefest.com and save normalized JSON. This JSON can then be used as the input file for the `import-festival-data` script.

## seed.ts

```
pnpm run db:seed
```

Seed vendors and drinks for the Hot Chocolate Festival.
Requires DATABASE_URL. Run `db:push` or migrations first.
Seeds under event slug `yvrhcf2026` (creates the event row if missing).
