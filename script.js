const appState = {
  step: 0,
  mode: "想找搭子吃饭",
  food: "中餐",
  distance: "步行 10 分钟",
  budget: "中预算",
  social: "轻松聊天",
  restaurantIndex: 0,
  buddyIndex: 0,
  saved: [],
  appointment: null,
};

const restaurants = [
  {
    name: "巷口小馆",
    type: "中餐",
    distance: "480m",
    walk: "步行 7 分钟",
    price: "人均 42",
    rating: "4.7",
    heat: "排队约 8 分钟",
    reason: "和你的中餐偏好、10 分钟步行范围、轻松聊天倾向匹配。",
  },
  {
    name: "青木食堂",
    type: "日料",
    distance: "620m",
    walk: "步行 9 分钟",
    price: "人均 58",
    rating: "4.6",
    heat: "工作日较稳",
    reason: "适合想吃清爽口味的人，也有相近预算的搭子正在找人。",
  },
  {
    name: "一碗轻食",
    type: "轻食",
    distance: "390m",
    walk: "步行 5 分钟",
    price: "人均 36",
    rating: "4.5",
    heat: "无需排队",
    reason: "距离最近，适合时间紧或想快速午餐的新人。",
  },
];

const buddies = [
  { name: "林同学", team: "产品部 12F", tags: "中餐 / 12:15 / 轻松聊天", score: "92%" },
  { name: "周同学", team: "运营部 10F", tags: "日料 / 12:00 / 认识新朋友", score: "88%" },
  { name: "陈同学", team: "设计部 9F", tags: "轻食 / 12:30 / 安静吃饭", score: "84%" },
];

const stepNames = [
  "未选择状态",
  "已选择偏好",
  "匹配中",
  "待邀约",
  "邀约待确认",
  "邀约成功",
  "待见面",
  "午餐进行中",
  "待评价",
  "已完成",
];

const fallbackCopy = [
  "若暂无搭子，保留餐厅推荐与收藏入口，并提示稍后提醒。",
  "已记录今日偏好，可用于餐厅与搭子的初始匹配。",
  "匹配中优先使用口味、距离、时间和社交倾向。",
  "若餐厅不可用，保留搭子并提示更换餐厅。",
  "若对方拒绝，返回搭子列表并保留当前餐厅。",
  "邀约成功后自动开启聊天与约定卡。",
  "可在聊天页修改时间、地点或取消邀约。",
  "碰头后进入午餐进行中，等待饭后评价。",
  "未评价时下次进入弱提醒，不阻断继续使用。",
  "评价结果只用于推荐优化，不公开展示。",
];

function $(selector) {
  return document.querySelector(selector);
}

function $all(selector) {
  return [...document.querySelectorAll(selector)];
}

function setStep(step) {
  appState.step = step;
  $("#stateLabel").textContent = stepNames[step];
  $all("#flowSteps li").forEach((item, index) => {
    item.classList.toggle("active", index === step);
  });
  $("#fallbackText").textContent = fallbackCopy[step];
}

function showScreen(id) {
  $all(".screen").forEach((screen) => screen.classList.toggle("active", screen.id === id));
  $all(".bottom-nav button").forEach((button) => {
    button.classList.toggle("active", button.dataset.nav === id);
  });
}

function renderRestaurant() {
  const restaurant = restaurants[appState.restaurantIndex];
  const saved = appState.saved.includes(restaurant.name);
  $("#restaurantCard").innerHTML = `
    <div class="card-title">
      <div>
        <h3>${restaurant.name}</h3>
        <p class="meta-line">${restaurant.distance} · ${restaurant.walk} · ${restaurant.price}</p>
      </div>
      <strong>${restaurant.rating}</strong>
    </div>
    <div class="tag-row">
      <span>${restaurant.type}</span>
      <span>${restaurant.heat}</span>
      <span>${appState.budget}</span>
    </div>
    <p class="reason">${restaurant.reason}</p>
    <div class="card-actions">
      <button class="outline-action" id="saveRestaurant">${saved ? "已收藏" : "收藏餐厅"}</button>
      <button class="solid-action" id="openInvite">发起邀约</button>
    </div>
  `;
  $("#saveRestaurant").addEventListener("click", saveCurrentRestaurant);
  $("#openInvite").addEventListener("click", () => openInvite(appState.buddyIndex));
}

function renderBuddies() {
  const ordered = [...buddies.slice(appState.buddyIndex), ...buddies.slice(0, appState.buddyIndex)];
  $("#buddyList").innerHTML = ordered
    .map((buddy, index) => `
      <article class="buddy-card">
        <div class="avatar">${buddy.name.slice(0, 1)}</div>
        <div>
          <h3>${buddy.name} · 匹配 ${buddy.score}</h3>
          <p>${buddy.team}</p>
          <p>${buddy.tags}</p>
        </div>
        <button data-buddy="${(appState.buddyIndex + index) % buddies.length}">邀约</button>
      </article>
    `)
    .join("");
  $all("[data-buddy]").forEach((button) => {
    button.addEventListener("click", () => openInvite(Number(button.dataset.buddy)));
  });
}

function renderSaved() {
  const names = appState.saved.length ? appState.saved : ["巷口小馆"];
  $("#savedRestaurants").innerHTML = names
    .map((name) => {
      const restaurant = restaurants.find((item) => item.name === name) || restaurants[0];
      return `<div class="saved-item"><strong>${restaurant.name}</strong><span>${restaurant.type} · ${restaurant.walk}</span></div>`;
    })
    .join("");
}

function saveCurrentRestaurant() {
  const name = restaurants[appState.restaurantIndex].name;
  if (!appState.saved.includes(name)) appState.saved.push(name);
  renderRestaurant();
  renderSaved();
}

function openInvite(buddyIndex) {
  appState.buddyIndex = buddyIndex;
  const restaurant = restaurants[appState.restaurantIndex];
  const buddy = buddies[appState.buddyIndex];
  $("#inviteCard").innerHTML = `
    <h3>${restaurant.name} × ${buddy.name}</h3>
    <p class="meta-line">${restaurant.type} · ${restaurant.walk} · ${restaurant.price}</p>
    <div class="tag-row">
      <span>${buddy.team}</span>
      <span>${buddy.tags}</span>
      <span>匹配 ${buddy.score}</span>
    </div>
  `;
  setStep(4);
  showScreen("inviteScreen");
}

function buildAppointment() {
  const restaurant = restaurants[appState.restaurantIndex];
  const buddy = buddies[appState.buddyIndex];
  appState.appointment = {
    restaurant,
    buddy,
    time: $("#timeSelect").value,
    place: $("#placeSelect").value,
    status: "待见面",
  };
}

function renderAppointment() {
  const { restaurant, buddy, time, place, status } = appState.appointment;
  const html = `
    <h3>${restaurant.name} · ${status}</h3>
    <p class="meta-line">和 ${buddy.name} 于 ${time} 在${place}碰头</p>
    <div class="tag-row">
      <span>${restaurant.walk}</span>
      <span>${restaurant.price}</span>
      <span>${buddy.score} 匹配</span>
    </div>
  `;
  $("#appointmentCard").innerHTML = html;
}

function addMessage(text, mine = false) {
  const node = document.createElement("div");
  node.className = `message${mine ? " mine" : ""}`;
  node.textContent = text;
  $("#chatWindow").appendChild(node);
  $("#chatWindow").scrollTop = $("#chatWindow").scrollHeight;
}

function startChat() {
  buildAppointment();
  setStep(6);
  renderAppointment();
  $("#chatWindow").innerHTML = "";
  addMessage(`${appState.appointment.buddy.name} 已接受邀约。`);
  addMessage(`我们 ${appState.appointment.time} 在${appState.appointment.place}见。`, true);
  showScreen("chatScreen");
}

function finishLunch() {
  appState.appointment.status = "已见面";
  renderAppointment();
  setStep(8);
  showScreen("reviewScreen");
}

function completeReview() {
  setStep(9);
  $("#donePanel").hidden = false;
}

function bindChoices() {
  $all("[data-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const group = button.dataset.choice;
      appState[group] = button.dataset.value;
      $all(`[data-choice="${group}"]`).forEach((item) => item.classList.remove("selected"));
      button.classList.add("selected");
      $("#profileFood").textContent = `${appState.food}、${restaurants[1].type}`;
      $("#profileSocial").textContent = appState.social;
    });
  });
}

function init() {
  bindChoices();
  renderRestaurant();
  renderBuddies();
  renderSaved();
  setStep(0);

  $("#matchButton").addEventListener("click", () => {
    setStep(2);
    window.setTimeout(() => {
      $("#summaryTitle").textContent = `${appState.food}优先，${appState.distance}`;
      setStep(appState.mode === "想找搭子吃饭" ? 3 : 0);
      showScreen("searchScreen");
    }, 450);
  });

  $all("[data-nav]").forEach((button) => {
    button.addEventListener("click", () => showScreen(button.dataset.nav));
  });

  $all(".map-pin").forEach((pin) => {
    pin.addEventListener("click", () => {
      appState.restaurantIndex = Number(pin.dataset.restaurant);
      $all(".map-pin").forEach((item) => item.classList.remove("selected"));
      pin.classList.add("selected");
      renderRestaurant();
    });
  });

  $("#shuffleBuddy").addEventListener("click", () => {
    appState.buddyIndex = (appState.buddyIndex + 1) % buddies.length;
    renderBuddies();
  });

  $("#rejectInvite").addEventListener("click", () => {
    setStep(3);
    showScreen("searchScreen");
  });

  $("#acceptInvite").addEventListener("click", startChat);

  $("#sendMessage").addEventListener("click", () => {
    const value = $("#messageInput").value.trim();
    if (!value) return;
    addMessage(value, true);
    $("#messageInput").value = "";
  });

  $("#sendCurrentRestaurant").addEventListener("click", () => {
    addMessage(`餐厅卡片：${restaurants[appState.restaurantIndex].name}，${restaurants[appState.restaurantIndex].walk}。`, true);
  });

  $("#sendSavedRestaurant").addEventListener("click", () => {
    const name = appState.saved[0] || restaurants[0].name;
    addMessage(`收藏餐厅：${name}，也可以下次一起试试。`, true);
  });

  $("#changeAppointment").addEventListener("click", () => openInvite(appState.buddyIndex));
  $("#meetButton").addEventListener("click", finishLunch);
  $("#finishReview").addEventListener("click", completeReview);
}

init();
