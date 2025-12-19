# EventCraft

This is the main repo for EventCraft. EventCraft is a GDSD project developed by group 3 in WiSe 2025 at HS Fulda.
With EventCraft you can create, manage, join events, and much more

# Team Info

| Name                | Email                                           | GitHub Username    |
| ------------------- | ------------------------------------------------| ------------------ |
| Mahesh Sharma       | mahesh.sharma@informatik.hs-fulda.de            | ms-fulda           |
| Venkat Bhavan       | venkat-bhavan.tati@informatik.hs-fulda.de       | venkatbhavan       |
| Long Tran           | phan-phuc-long.tran@informatik.hs-fulda.de      | LongTran112        |
| Zia Rasheed Ahmed   | zia-rasheed.ahmed@informatik.hs-fulda.de        | ZiaRasheedAhmed573 |
| Muhammad Areeb Baig | muhammad-areeb.baig@informatik.hs-fulda.de      | mareebbaig         |
| Dipesh Bartaula     | dipesh.bartaula@informatik.hs-fulda.de          | Dipesh-56          |
| Prit Dholariya      | prit-sanjaybhai.dholariya@informatik.hs-fulda.de| pritDholariya      |

# How to run

### 1. Create the .env file
- Take reference from `.env.sample` file and create `.env` file with your own credentials.

### 2. Start the application using Docker Compose
```
$ docker-compose up --build -d
```
- The --build flag ensures the images are rebuilt.
- The -d flag runs the containers in detached mode.

### 3. Access the frontend
- Open your browser and navigate to `localhost:8080`

### 4. To bring the services down, run
```sh
$ docker-compose down
```


## NOTES
- Make sure Docker and Docker Compose are installed.
- Add .env to .gitignore to avoid committing sensitive credentials.
- To stop the containers:
    ```sh
      $ docker-compose down
    ```

## Troubleshooting

### Cache Issues During Development

If you experience routing issues or see stale code when testing (especially with Chrome DevTools remote debugging):

**Clear Vite cache:**
```bash
rm -rf Frontend/event-craft/node_modules/.vite
```

**For Chrome DevTools debugging:**
- Enable "Disable cache" in the Network tab
- Do hard refresh: `Ctrl+Shift+R` (Windows/Linux) or `Cmd+Shift+R` (Mac)

**Note:** Chrome DevTools remote debugging instances have more aggressive caching than regular browser windows.
