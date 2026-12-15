insert into categories (name, sort) values
  ('Классика', 1),
  ('Острые', 2),
  ('Напитки', 3);

insert into menu_items (category_id, name, description, photo_url, price, is_available, sort) values
  (1, 'Шаверма классическая', 'Курица, овощи, соус', 'https://images.unsplash.com/photo-1676300187013-7540d4e9440d?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D', 320, true, 1),
  (1, 'Шаверма с сыром', 'Курица, сыр, овощи', 'https://images.unsplash.com/photo-1762284513096-e411d20c1a4d?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D', 370, true, 2),
  (2, 'Шаверма острая', 'Курица, острый соус, халапеньо', 'https://images.unsplash.com/photo-1778168199427-4e839943d20f?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D', 350, true, 1),
  (2, 'Шаверма XXL острая', 'Двойная порция, острый соус', 'https://images.unsplash.com/photo-1574343635105-4cf2ea136b8b?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D', 490, false, 2),
  (3, 'Чай чёрный', '250 мл', 'https://images.unsplash.com/photo-1546641555-20676239fb5d?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D', 80, true, 1),
  (3, 'Кола', '0.33 л', 'https://images.unsplash.com/photo-1578837913499-336960ab503d?w=500&auto=format&fit=crop&q=60', 120, true, 2);
