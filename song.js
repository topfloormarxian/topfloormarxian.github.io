const USER = "TARPwarrior";
const KEY = "28e40e4123a2ec2a0b463194862f789c";

const box = document.getElementById("song");
const address = "https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks"
  + "&user=" + USER + "&api_key=" + KEY + "&format=json&limit=10";

function add(parent, tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  parent.appendChild(el);
  return el;
}

function link(parent, track) {
  const a = add(parent, "a");
  a.href = "https://open.spotify.com/search/"
    + encodeURIComponent(track.name + " " + track.artist["#text"]);
  a.target = "_blank";
  a.rel = "noopener";
  return a;
}

function same(a, b) {
  return a.name === b.name && a.artist["#text"] === b.artist["#text"];
}

async function showSong() {
  try {
    const reply = await fetch(address);
    if (!reply.ok) return;
    const data = await reply.json();
    const tracks = [].concat(data.recenttracks.track);
    const first = tracks[0];
    if (!first) return;
    const playing = first["@attr"] && first["@attr"].nowplaying === "true";

    box.replaceChildren();
    const main = link(box, first);

    const picture = first.image && first.image[first.image.length - 1]["#text"];
    if (picture && !picture.includes("2a96cbd8b46e442fc41c2b86b821562f")) {
      const img = add(main, "img");
      img.src = picture;
      img.alt = "Album cover: " + first.album["#text"];
      img.onerror = () => img.remove();
    }
    add(main, "div", "label", playing ? "Now listening" : "Last played");
    add(main, "div", "title", first.name);
    add(main, "div", "", first.artist["#text"]);

    const before = tracks.find(t => !same(t, first));
    if (playing && before) {
      const old = link(add(box, "div", "before"), before);
      add(old, "div", "label", "Last played");
      add(old, "div", "", before.name + ", " + before.artist["#text"]);
    }
  } catch (error) {
    console.log("Song could not load", error);
  }
}

showSong();
setInterval(showSong, 60000);
