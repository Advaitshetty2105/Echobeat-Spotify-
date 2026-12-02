("Let's write JavaScript");

let currentSong = new Audio();
let songs = [];
let currFolder;
function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    let minutes = Math.floor(seconds / 60);
    let secs = Math.floor(seconds % 60);

    minutes = String(minutes).padStart(2, "0");
    secs = String(secs).padStart(2, "0");

    return `${minutes}:${secs}`;
}
async function getSongs(folder) {
    currFolder = folder;
    let a = await fetch(`songs/${currFolder}/`);
    let response = await a.text();
    let div = document.createElement("div");
    div.innerHTML = response;

    let as = div.getElementsByTagName("a");
    songs = [];

    for (let i = 0; i < as.length; i++) {
        let element = as[i];

        if (element.href.endsWith(".mp3")) {
            let song = decodeURIComponent(element.href);

            song = song.split("/").pop();
            song = song.split("\\").pop();

            songs.push(song);
        }
    }

    //showing all songs in playlist
    songUL = document.querySelector(".songList ul");
    songUL.innerHTML = "";

    songs.forEach(song => {

        let displayName = song
            .replace(".mp3", "")
            .replace("320 Kbps", "")
            .trim()
            .replace(" Bhoothnath", " - Bhoothnath")
            .replace(" Entertainment", " - Entertainment")
            .replace(" Agent Vinod", " - Agent Vinod")
            .replace(" De Dana Dan", " - De Dana Dan")
            .replace(" Kyaa Super Kool Hain Hum", " - Kyaa Super Kool Hain Hum")
            .replace("--", " - ");

        songUL.innerHTML += `
        <li data-song="${song}">
            <img class="invert" src="img/music.svg">

            <div class="info">
                <div>${displayName}</div>
            </div>

            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="img/play.svg">
            </div>
        </li>`;
    });

    return songs;
}


function playMusic(track, pause = false) {
    currentSong.src = `songs/${currFolder}/` + track;

    if (!pause) {
        currentSong.play();
        document.getElementById("play").src = "img/pause.svg";
    }

    document.querySelector(".songinfo").innerHTML = track
        .replace(".mp3", "")
        .replace("320 Kbps", "")
        .replace(" Bhoothnath", " - Bhoothnath")
        .replace(" Entertainment", " - Entertainment")
        .replace(" Agent Vinod", " - Agent Vinod")
        .replace(" De Dana Dan", " - De Dana Dan")
        .replace(" Kyaa Super Kool Hain Hum", " - Kyaa Super Kool Hain Hum")
        .replace("--", " - ")
        .trim();
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";


}

async function displayAlbums() {

    let a = await fetch("songs/");
    let response = await a.text();

    let div = document.createElement("div");
    div.innerHTML = response;

    let anchors = div.getElementsByTagName("a");
    console.log(div.innerHTML);
    console.log(anchors.length);
    let cardContainer = document.querySelector(".cardContainer");

    cardContainer.innerHTML = "";

    let folders = [];

    Array.from(anchors).forEach(e => {

        let href = e.getAttribute("href");

        if (!href) return;

        if (href.includes("/songs/")) {

            let folder = href.split("/").pop();

            if (folder !== "") {
                folders.push(folder);
            }

        }

    });

    folders = [...new Set(folders)];

    console.log(folders);
   
    for (const folder of folders) {

        try {

            let info = await fetch(`songs/${folder}/info.json`);
            let metadata = await info.json();

            cardContainer.innerHTML += `
            <div data-folder="${folder}" class="card">

                <div class="play">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                        <path d="M8 6V18L18 12L8 6Z"/>
                    </svg>
                </div>

                <img src="songs/${folder}/cover.jpg">

                <h2>${metadata.title}</h2>

                <p>${metadata.description}</p>

            </div>`;

        } catch (err) {
            console.log("Couldn't load", folder);
        }

    }

   
    document.querySelectorAll(".card").forEach(card => {

        card.addEventListener("click", async () => {

            songs = await getSongs(card.dataset.folder);

            playMusic(songs[0]);

            document.querySelectorAll(".songList li").forEach(li => {
                li.addEventListener("click", () => {
                    playMusic(li.dataset.song);
                });
            });

        });

    });

}
async function main() {

    //get the list of all the songs
    await getSongs("Happy");
    playMusic(songs[0], true)

    //Display the list of songs in the albums
    await displayAlbums()




    //Attach an event listener to each song
    document.querySelectorAll(".songList li").forEach(li => {
        li.addEventListener("click", () => {
            playMusic(li.dataset.song);
        });
    });

    //Attach an event listyener to play, next and previous
    const play = document.getElementById("play");
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play()
            play.src = "img/pause.svg"
        }
        else {
            currentSong.pause()
            play.src = "img/play.svg"
        }
    })
    //Listen for timeupdate event
    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)} 
        / ${secondsToMinutesSeconds(currentSong.duration)}`;
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
    });

    //Add an event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100
    })

    //Add an eventlistener for hamburger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0"
    })
    //Add an eventlistener for close button 
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%"
    })

    //Add an event listener to previous 
    previous.addEventListener("click", () => {
        let currentFile = decodeURIComponent(currentSong.src.split("/").pop()).trim();
        let index = songs.findIndex(song => song.trim() === currentFile);
        if (index > 0) {
            playMusic(songs[index - 1]);
        }
    });

    //Add an event listener to  next 
    next.addEventListener("click", () => {
        let currentFile = decodeURIComponent(currentSong.src.split("/").pop()).trim();
        let index = songs.findIndex(song => song.trim() === currentFile);
        if (index < songs.length - 1) {
            playMusic(songs[index + 1]);
        }
    });

    //Add an event to volume
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("input", (e) => {
        console.log("Setting volume to", e.target.value, "/ 100");
        currentSong.volume = parseInt(e.target.value) / 100;
    });
 
    //Adding event listener to mute track
    document.querySelector(".volume>img").addEventListener("click", e=>{
        if(e.target.src.includes("volume.svg")){
            e.target.src = e.target.src.replace("volume.svg", "mute.svg");
            currentSong.volume = 0;
             document.querySelector(".range").getElementsByTagName("input")[0].value=0;    
        }
        else{
           e.target.src = e.target.src.replace("mute.svg", "volume.svg");
            currentSong.volume = .10;
             document.querySelector(".range").getElementsByTagName("input")[0].value=10; 
        }

    });


}
main();