(() => {
  const section = document.querySelector('.home-services');
  if (!section) return;

  const groups = [...section.querySelectorAll('.home-services__group')];
  const tabs = document.createElement('div');
  tabs.className = 'home-services__tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'Our service areas');

  const buttons = groups.map((group, index) => {
    const button = document.createElement('button');
    const heading = group.querySelector('h3');
    button.type = 'button';
    button.className = 'home-services__tab';
    button.id = `home-services-tab-${index + 1}`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', `home-services-panel-${index + 1}`);
    button.textContent = ['Digital Marketing', 'Development', 'Staffing'][index];
    group.id = `home-services-panel-${index + 1}`;
    group.setAttribute('role', 'tabpanel');
    group.setAttribute('aria-labelledby', button.id);
    group.tabIndex = 0;
    tabs.append(button);

    const list = group.querySelector('.home-services__list');
    const viewport = document.createElement('div');
    const track = document.createElement('div');
    viewport.className = 'home-services__viewport';
    track.className = 'home-services__track';
    list.before(viewport);
    viewport.append(track);
    track.append(list);
    const duplicate = list.cloneNode(true);
    duplicate.setAttribute('aria-hidden', 'true');
    duplicate.querySelectorAll('a').forEach((link) => { link.tabIndex = -1; });
    track.append(duplicate);
    return button;
  });

  const activate = (index, focus = false) => {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-selected', String(i === index));
      button.tabIndex = i === index ? 0 : -1;
      groups[i].hidden = i !== index;
    });
    if (focus) buttons[index].focus();
  };
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => activate(index));
    button.addEventListener('keydown', (event) => {
      const next = event.key === 'ArrowRight' ? (index + 1) % buttons.length
        : event.key === 'ArrowLeft' ? (index + buttons.length - 1) % buttons.length
          : event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : null;
      if (next === null) return;
      event.preventDefault();
      activate(next, true);
    });
  });
  section.querySelector('.home-services__title').after(tabs);
  section.classList.add('home-services--tabs-ready');
  activate(0);
})();

(() => {
  const section = document.querySelector('.home-solution-guide');
  if (!section) return;
  const tabs = [...section.querySelectorAll('.home-solution-guide__tab')];
  const panels = [...section.querySelectorAll('.home-solution-guide__panel')];
  const activate = (index, focus = false) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (focus) tabs[index].focus();
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index));
    tab.addEventListener('keydown', (event) => {
      const next = event.key === 'ArrowDown' || event.key === 'ArrowRight' ? (index + 1) % tabs.length
        : event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length
          : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null;
      if (next === null) return;
      event.preventDefault();
      activate(next, true);
    });
  });
})();
