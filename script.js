// ---------- ДАННЫЕ ----------
let categories = JSON.parse(localStorage.getItem("categories")) || [];
let menu = JSON.parse(localStorage.getItem("menu")) || [];

// ---------- ФУНКЦИИ ----------

// Рендер главного меню (для сайта)
function renderMenu(filterCat = null) {
  const menuContainer = document.getElementById("menu");
  if (!menuContainer) return;

  menuContainer.innerHTML = "";

  const catsToRender = filterCat 
    ? categories.filter(cat => cat === filterCat) 
    : categories;

  catsToRender.forEach(cat => {
    // Заголовок категории
    const catTitle = document.createElement("h2");
    catTitle.textContent = cat;
    catTitle.style.width = "100%";
    catTitle.style.textAlign = "left";
    catTitle.style.margin = "1rem 0 0.5rem";
    catTitle.style.color = "#73844A"; 
    catTitle.style.fontFamily = "'Georgia', serif";
    menuContainer.appendChild(catTitle);

    // Блюда категории
    const dishesInCat = menu.filter(d => d.category === cat);
    dishesInCat.forEach(dish => {
      const dishEl = document.createElement("div");
      dishEl.className = "dish-card";
      dishEl.innerHTML = `
        <div class="dish-image">
          <img src="${dish.img}" alt="${dish.name}">
          <span class="price-tag">${dish.price} ₸</span>
        </div>
        <div class="dish-info">
          <h3>${dish.name}</h3>
          <p>${dish.desc}</p>
        </div>
      `;
      menuContainer.appendChild(dishEl);
    });

    if (dishesInCat.length === 0) {
      const emptyMsg = document.createElement("p");
      emptyMsg.textContent = "Блюд пока нет.";
      emptyMsg.style.fontStyle = "italic";
      menuContainer.appendChild(emptyMsg);
    }
  });
}

// Рендер админки (без категорий, просто карточки + кнопка удалить)
function renderAdminMenu() {
  const menuContainer = document.getElementById("adminMenu");
  if (!menuContainer) return;

  menuContainer.innerHTML = "";

  menu.forEach((dish, i) => {
    const dishEl = document.createElement("div");
    dishEl.className = "dish-card";
    dishEl.innerHTML = `
      <div class="dish-image">
        <img src="${dish.img}" alt="${dish.name}">
        <span class="price-tag">${dish.price} ₸</span>
      </div>
      <div class="dish-info">
        <h3>${dish.name}</h3>
        <p>${dish.desc}</p>
        <button onclick="deleteDish(${i})">Удалить</button>
      </div>
    `;
    menuContainer.appendChild(dishEl);
  });
}

// Удаление блюда (для админки)
function deleteDish(index) {
  menu.splice(index, 1);
  localStorage.setItem("menu", JSON.stringify(menu));
  renderAdminMenu(); // перерендер админки
  renderMenu();      // обновляем главное меню
}

// Рендер категорий для фильтра (главная)
function renderCategoryTabs() {
  const tabsContainer = document.getElementById("categoryTabs");
  if (!tabsContainer) return;

  tabsContainer.innerHTML = "";

  // Кнопка "Все"
  const allBtn = document.createElement("button");
  allBtn.className = "tab-btn active";
  allBtn.textContent = "Все";
  allBtn.onclick = () => {
    document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
    allBtn.classList.add("active");
    renderMenu();
  };
  tabsContainer.appendChild(allBtn);

  categories.forEach(cat => {
    const btn = document.createElement("button");
    btn.className = "tab-btn";
    btn.textContent = cat;
    btn.onclick = () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderMenu(cat);
    };
    tabsContainer.appendChild(btn);
  });
}

// Рендер категорий в админке для селекта
function renderCategorySelect() {
  const select = document.getElementById("dishCategory");
  if (!select) return;

  select.innerHTML = `<option value="">Выберите категорию</option>`;
  categories.forEach(cat => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat;
    select.appendChild(option);
  });
}

// ---------- АДМИНКА ----------

// Добавление категории
const addCatBtn = document.getElementById("addCategoryBtn");
const newCatInput = document.getElementById("newCategory");
if (addCatBtn) {
  addCatBtn.addEventListener("click", () => {
    const catName = newCatInput.value.trim();
    if (!catName) return alert("Введите название категории!");
    if (categories.includes(catName)) return alert("Такая категория уже существует!");

    categories.push(catName);
    localStorage.setItem("categories", JSON.stringify(categories));
    newCatInput.value = "";
    renderCategorySelect();
    renderCategoryList();
    renderCategoryTabs();
  });
}

// Список категорий в админке
function renderCategoryList() {
  const list = document.getElementById("categoryList");
  if (!list) return;
  list.innerHTML = "";
  categories.forEach((cat, i) => {
    const li = document.createElement("li");
    li.textContent = cat + " ";
    const delBtn = document.createElement("button");
    delBtn.textContent = "Удалить";
    delBtn.onclick = () => {
      if (confirm(`Удалить категорию "${cat}"? Все блюда этой категории будут удалены.`)) {
        categories.splice(i, 1);
        menu = menu.filter(d => d.category !== cat);
        localStorage.setItem("categories", JSON.stringify(categories));
        localStorage.setItem("menu", JSON.stringify(menu));
        renderMenu();
        renderCategorySelect();
        renderCategoryList();
        renderCategoryTabs();
      }
    };
    li.appendChild(delBtn);
    list.appendChild(li);
  });
}

// Загрузка фото для админки
const imgInput = document.getElementById("dishImgUpload");
const preview = document.getElementById("preview");
if (imgInput) {
  imgInput.addEventListener("change", function() {
    const file = this.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = function(e) {
        preview.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  });
}

// Добавление блюда
const addDishForm = document.getElementById("addDishForm");
if (addDishForm) {
  addDishForm.addEventListener("submit", e => {
    e.preventDefault();
    const file = imgInput.files[0];
    if (!file) return alert("Выберите фото блюда!");
    const category = document.getElementById("dishCategory").value;
    if (!category) return alert("Выберите категорию!");

    const reader = new FileReader();
    reader.onload = function(e) {
      const dish = {
        name: document.getElementById("dishName").value,
        price: document.getElementById("dishPrice").value,
        desc: document.getElementById("dishDesc").value,
        img: e.target.result,
        category: category
      };
      menu.push(dish);
      localStorage.setItem("menu", JSON.stringify(menu));
      renderMenu();
      addDishForm.reset();
      preview.src = "";
    };
    reader.readAsDataURL(file);
  });
}

// ---------- ИНИЦИАЛИЗАЦИЯ ----------
renderCategoryTabs();
renderCategorySelect();
renderCategoryList();
renderMenu();

// Если есть админка — рендерим её
if (document.getElementById("adminMenu")) {
  renderAdminMenu();
}