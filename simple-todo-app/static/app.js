const Todo = {
    list: [],
    current: "",

    load: () => {
        return m.request({
            method: "GET",
            url: "/api/todos",
        }).then((result) => {
            Todo.list = result;
        });
    },

    save: (e) => {
        e.preventDefault();
        if (Todo.current.trim() === "") return;

        return m.request({
            method: "POST",
            url: "/api/todos",
            body: { title: Todo.current, completed: false },
        }).then((result) => {
            Todo.list.push(result);
            Todo.current = "";
        });
    },

    toggle: (item) => {
        return m.request({
            method: "PUT",
            url: "/api/todos/" + item.id,
            body: { completed: !item.completed },
        }).then(() => {
            item.completed = !item.completed;
        });
    },

    delete: (item) => {
        return m.request({
            method: "DELETE",
            url: "/api/todos/" + item.id,
        }).then(() => {
            Todo.list = Todo.list.filter((t) => t.id !== item.id);
        });
    }
};

const App = {
    oninit: Todo.load,

    view: () => {
        return m("div", [
            m("h1", "Team Todo List"),
            m("form.input-group", { onsubmit: Todo.save }, [
                m("input[type=text][placeholder=What needs to be done?]", {
                    oninput: (e) => { Todo.current = e.target.value; },
                    value: Todo.current
                }),
                m("button[type=submit]", "Add")
            ]),
            m("ul", Todo.list.map((item) => {
                return m("li", { class: item.completed ? "completed" : "" }, [
                    m("input[type=checkbox]", {
                        checked: item.completed,
                        onclick: () => { Todo.toggle(item); }
                    }),
                    m("span.title", item.title),
                    m("button.delete-btn", {
                        onclick: () => { Todo.delete(item); }
                    }, "Delete")
                ]);
            }))
        ]);
    }
};

m.mount(document.getElementById("app"), App);
