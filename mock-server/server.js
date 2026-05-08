const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const DELAY_MS = 300;

app.use(cors());
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));

app.use((_, __, next) => {
  setTimeout(next, DELAY_MS);
});

function dataPath(file) {
  return path.join(DATA_DIR, file);
}

function readCollection(file) {
  return JSON.parse(fs.readFileSync(dataPath(file), "utf-8"));
}

function writeCollection(file, data) {
  fs.writeFileSync(dataPath(file), JSON.stringify(data, null, 2), "utf-8");
}

function makeResponse(data, success = true, totalItems, errorCode = null) {
  const payload = {
    data,
    success,
    totalItems: typeof totalItems === "number" ? totalItems : Array.isArray(data) ? data.length : data ? 1 : 0,
  };

  if (errorCode !== null) {
    payload.errorCode = errorCode;
  }

  return payload;
}

function parseBodyOrQuery(req, key) {
  return req.body?.[key] ?? req.query?.[key];
}

function paginate(items, startRaw, limitRaw) {
  const start = Number(startRaw ?? 0);
  const limit = Number(limitRaw ?? items.length);
  if (Number.isNaN(start) || Number.isNaN(limit) || limit < 0 || start < 0) {
    return items;
  }
  return items.slice(start, start + limit);
}

function filterByKeyword(items, keywordKeys, keywordValue) {
  if (!keywordValue) {
    return items;
  }

  const keyword = String(keywordValue).toLowerCase();
  return items.filter((item) =>
    keywordKeys.some((k) => String(item?.[k] ?? "").toLowerCase().includes(keyword))
  );
}

function buildCrudRoutes({ base, file, idField, keywordKeys }) {
  app.get(`/rest/${base}`, (req, res) => {
    const list = readCollection(file);
    const filters = parseBodyOrQuery(req, "filters") || {};
    const candidateKeyword = filters.keyword || filters.keyWord || filters.name || parseBodyOrQuery(req, "keyword");
    const filtered = filterByKeyword(list, keywordKeys, candidateKeyword);
    const data = paginate(filtered, parseBodyOrQuery(req, "start"), parseBodyOrQuery(req, "limit"));
    return res.json(makeResponse(data, true, filtered.length));
  });

  app.get(`/ws/${base}`, (req, res) => {
    const list = readCollection(file);
    const data = paginate(list, parseBodyOrQuery(req, "start"), parseBodyOrQuery(req, "limit"));
    return res.json(makeResponse(data, true, list.length));
  });

  app.post(`/rest/${base}`, (req, res) => {
    const list = readCollection(file);
    const incoming = req.body?.[`${base}DTO`] || req.body || {};

    if (!incoming[idField]) {
      const maxId = list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
      if (idField === "id") {
        incoming.id = maxId + 1;
      }
    }

    list.push(incoming);
    writeCollection(file, list);
    return res.status(201).json(makeResponse(incoming, true, 1));
  });

  app.put(`/rest/${base}`, (req, res) => {
    const list = readCollection(file);
    const incoming = req.body?.[`${base}DTO`] || req.body || {};
    const idx = list.findIndex((item) => String(item[idField]) === String(incoming[idField]));

    if (idx === -1) {
      return res.status(404).json(makeResponse(null, false, 0, "NOT_FOUND"));
    }

    const updated = { ...list[idx], ...incoming, updatedDate: new Date().toISOString() };
    list[idx] = updated;
    writeCollection(file, list);
    return res.json(makeResponse(updated, true, 1));
  });

  app.get(`/rest/${base}/:${idField}`, (req, res) => {
    const list = readCollection(file);
    const found = list.find((item) => String(item[idField]) === String(req.params[idField]));

    if (!found) {
      return res.status(404).json(makeResponse(null, false, 0, "NOT_FOUND"));
    }

    return res.json(makeResponse(found, true, 1));
  });

  app.get(`/ws/${base}/:${idField}`, (req, res) => {
    const list = readCollection(file);
    const found = list.find((item) => String(item[idField]) === String(req.params[idField]));

    if (!found) {
      return res.status(404).json(makeResponse(null, false, 0, "NOT_FOUND"));
    }

    return res.json(makeResponse(found, true, 1));
  });

  app.delete(`/rest/${base}/:${idField}`, (req, res) => {
    const list = readCollection(file);
    const idx = list.findIndex((item) => String(item[idField]) === String(req.params[idField]));

    if (idx === -1) {
      return res.status(404).json(makeResponse(null, false, 0, "NOT_FOUND"));
    }

    const [deleted] = list.splice(idx, 1);
    writeCollection(file, list);
    return res.json(makeResponse(deleted, true, 1));
  });
}

buildCrudRoutes({ base: "article", file: "articles.json", idField: "code", keywordKeys: ["code", "title", "description", "keyWord"] });
buildCrudRoutes({ base: "banner", file: "banners.json", idField: "id", keywordKeys: ["title", "link"] });
buildCrudRoutes({ base: "catalogue", file: "catalogues.json", idField: "code", keywordKeys: ["code", "name"] });
buildCrudRoutes({ base: "category", file: "categories.json", idField: "code", keywordKeys: ["code", "name"] });
buildCrudRoutes({ base: "link", file: "links.json", idField: "id", keywordKeys: ["facebook", "youtube"] });
buildCrudRoutes({ base: "video", file: "videos.json", idField: "id", keywordKeys: ["title", "link"] });

app.get("/rest/education_type", (_, res) => {
  const data = readCollection("education_types.json");
  return res.json(makeResponse(data, true, data.length));
});

app.get("/ws/education_type", (_, res) => {
  const data = readCollection("education_types.json");
  return res.json(makeResponse(data, true, data.length));
});

app.get("/rest/register_email", (_, res) => {
  const data = readCollection("register_emails.json");
  return res.json(makeResponse(data, true, data.length));
});

app.post("/ws/register_email", (req, res) => {
  const list = readCollection("register_emails.json");
  const email = parseBodyOrQuery(req, "email") || req.body?.registerEmailDTO?.email;

  if (!email) {
    return res.status(400).json(makeResponse(null, false, 0, "EMAIL_REQUIRED"));
  }

  const created = { id: list.length + 1, email, createdDate: new Date().toISOString() };
  list.push(created);
  writeCollection("register_emails.json", list);
  return res.status(201).json(makeResponse(created, true, 1));
});

app.get("/rest/question", (_, res) => {
  const data = readCollection("questions.json");
  return res.json(makeResponse(data, true, data.length));
});

app.get("/ws/question", (_, res) => {
  const data = readCollection("questions.json");
  return res.json(makeResponse(data, true, data.length));
});

app.put("/rest/question", (req, res) => {
  const list = readCollection("questions.json");
  const incoming = req.body?.questionDTO || req.body || {};
  const idx = list.findIndex((q) => String(q.id) === String(incoming.id));

  if (idx === -1) {
    return res.status(404).json(makeResponse(null, false, 0, "NOT_FOUND"));
  }

  list[idx] = { ...list[idx], ...incoming, updatedDate: new Date().toISOString() };
  writeCollection("questions.json", list);
  return res.json(makeResponse(list[idx], true, 1));
});

app.post("/ws/question", (req, res) => {
  const list = readCollection("questions.json");
  const incoming = req.body?.questionDTO || req.body || {};
  const created = { ...incoming, id: list.reduce((m, i) => Math.max(m, i.id || 0), 0) + 1, createdDate: new Date().toISOString(), updatedDate: new Date().toISOString() };
  list.push(created);
  writeCollection("questions.json", list);
  return res.status(201).json(makeResponse(created, true, 1));
});

app.get("/rest/user", (_, res) => {
  const data = readCollection("users.json");
  return res.json(makeResponse(data, true, data.length));
});

app.get("/rest/user/:username", (req, res) => {
  const data = readCollection("users.json");
  const found = data.find((u) => u.username === req.params.username);
  if (!found) {
    return res.status(404).json(makeResponse(null, false, 0, "NOT_FOUND"));
  }
  return res.json(makeResponse(found, true, 1));
});

app.post("/rest/user", (req, res) => {
  const list = readCollection("users.json");
  const incoming = req.body?.userDTO || req.body || {};
  const created = { ...incoming, id: list.reduce((m, i) => Math.max(m, i.id || 0), 0) + 1, createdDate: new Date().toISOString(), updatedDate: new Date().toISOString() };
  list.push(created);
  writeCollection("users.json", list);
  return res.status(201).json(makeResponse(created, true, 1));
});

app.put("/rest/user", (req, res) => {
  const list = readCollection("users.json");
  const incoming = req.body?.userDTO || req.body || {};
  const idx = list.findIndex((u) => u.username === incoming.username);
  if (idx === -1) {
    return res.status(404).json(makeResponse(null, false, 0, "NOT_FOUND"));
  }
  list[idx] = { ...list[idx], ...incoming, updatedDate: new Date().toISOString() };
  writeCollection("users.json", list);
  return res.json(makeResponse(list[idx], true, 1));
});

app.delete("/rest/user/:username", (req, res) => {
  const list = readCollection("users.json");
  const idx = list.findIndex((u) => u.username === req.params.username);
  if (idx === -1) {
    return res.status(404).json(makeResponse(null, false, 0, "NOT_FOUND"));
  }
  const [deleted] = list.splice(idx, 1);
  writeCollection("users.json", list);
  return res.json(makeResponse(deleted, true, 1));
});

app.post("/rest/change_password", (req, res) => {
  const list = readCollection("users.json");
  const username = parseBodyOrQuery(req, "username");
  const oldPassword = parseBodyOrQuery(req, "oldPassword");
  const newPassword = parseBodyOrQuery(req, "newPassword");
  const user = list.find((u) => u.username === username);

  if (!user) {
    return res.status(404).json(makeResponse(null, false, 0, "USER_NOT_FOUND"));
  }
  if (String(user.password) !== String(oldPassword)) {
    return res.status(400).json(makeResponse(null, false, 0, "WRONG_PASSWORD"));
  }

  user.password = String(newPassword || "");
  user.updatedDate = new Date().toISOString();
  writeCollection("users.json", list);
  return res.json(makeResponse({ username: user.username }, true, 1));
});

app.post("/rest/login", (req, res) => {
  const users = readCollection("users.json");
  const username = parseBodyOrQuery(req, "username");
  const password = parseBodyOrQuery(req, "password");
  const user = users.find((u) => u.username === username && u.password === password);

  if (!user) {
    return res.status(401).json(makeResponse(null, false, 0, "UNAUTHORIZED"));
  }

  return res.json(makeResponse({ token: `mock-token-${user.username}`, username: user.username }, true, 1));
});

app.post("/ws/login", (req, res) => {
  const users = readCollection("users.json");
  const username = parseBodyOrQuery(req, "username");
  const password = parseBodyOrQuery(req, "password");
  const user = users.find((u) => u.username === username && u.password === password);

  if (!user) {
    return res.status(401).json(makeResponse(null, false, 0, "UNAUTHORIZED"));
  }

  return res.json(makeResponse({ token: `mock-token-${user.username}`, username: user.username }, true, 1));
});

app.get("/ws/logout", (_, res) => {
  return res.json(makeResponse({ message: "Logged out successfully" }, true, 1));
});

app.post("/rest/file_upload", (req, res) => {
  return res.status(201).json(makeResponse({ fileName: "office-file-mock.docx", url: "/mock-files/office-file-mock.docx" }, true, 1));
});

app.post("/rest/image_upload", (req, res) => {
  return res.status(201).json(makeResponse({ fileName: "image-file-mock.jpg", url: "/mock-files/image-file-mock.jpg" }, true, 1));
});

app.post("/rest/upload", (req, res) => {
  const list = readCollection("uploads.json");
  const imageName = parseBodyOrQuery(req, "imageName") || `uploaded-${Date.now()}.jpg`;
  const created = { id: list.length + 1, imageName, url: `/mock-files/${imageName}`, createdDate: new Date().toISOString() };
  list.push(created);
  writeCollection("uploads.json", list);
  return res.status(201).json(makeResponse(created, true, 1));
});

app.delete("/rest/upload/:imageName", (req, res) => {
  const list = readCollection("uploads.json");
  const idx = list.findIndex((f) => f.imageName === req.params.imageName);

  if (idx === -1) {
    return res.status(404).json(makeResponse(null, false, 0, "NOT_FOUND"));
  }

  const [deleted] = list.splice(idx, 1);
  writeCollection("uploads.json", list);
  return res.json(makeResponse(deleted, true, 1));
});

app.get("/health", (_, res) => {
  res.json({ status: "ok" });
});

app.use((req, res) => {
  res.status(404).json(makeResponse(null, false, 0, "ENDPOINT_NOT_MOCKED"));
});

app.listen(PORT, () => {
  console.log(`Mock server is running at http://localhost:${PORT}`);
});
