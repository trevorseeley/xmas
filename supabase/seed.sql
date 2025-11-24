-- Seed data for Secret Santa Christmas App

-- Insert family members
INSERT INTO users (name, role, group_type, avatar_emoji) VALUES
  -- Grandparents
  ('Rob', 'adult', 'men', '👴'),
  ('Patricia', 'adult', 'women', '👵'),
  ('Alice', 'adult', 'women', '👵'),

  -- Adults - Men
  ('Josh', 'adult', 'men', '👨'),
  ('Trevor', 'adult', 'men', '👨'),
  ('Andy', 'adult', 'men', '👨'),

  -- Adults - Women
  ('Shanna', 'adult', 'women', '👩'),
  ('Tara', 'adult', 'women', '👩'),
  ('Leya', 'adult', 'women', '👩'),

  -- Teenagers (Christmas Elves)
  ('Liam', 'teen', 'none', '🧝'),
  ('Samira', 'teen', 'none', '🧝'),

  -- Toddlers (Mischief Makers)
  ('Otto', 'toddler', 'none', '👦'),
  ('Tristan', 'toddler', 'none', '👦'),
  ('Willa', 'toddler', 'none', '👧'),

  -- Baby
  ('Hannah', 'baby', 'none', '👶');

-- Insert hilarious dog reindeer quotes
INSERT INTO dog_quotes (dog_name, quote) VALUES
  -- Bodhi the Wise Reindeer
  ('Bodhi', 'Remember, the true gift is the journey... to the cookie jar. 🍪'),
  ('Bodhi', 'Inner peace is important. So is inner pizza. 🍕'),
  ('Bodhi', 'Namaste... means I''m staying right here by the fireplace.'),
  ('Bodhi', 'Find your zen... I found mine under the Christmas tree.'),
  ('Bodhi', 'The universe whispers... it''s saying "treats" I think.'),
  ('Bodhi', 'Be present in the moment. Preferably when presents are being opened.'),
  ('Bodhi', 'Meditation is key. I meditate on bacon daily.'),

  -- Jasper the Mischievous Reindeer
  ('Jasper', 'I''m not saying I ate the gingerbread man... but have you seen him? 😏'),
  ('Jasper', 'Santa''s watching? Perfect, he can watch me steal these cookies!'),
  ('Jasper', 'Naughty list? That''s just a VIP club! ✨'),
  ('Jasper', 'These ornaments look... chewable. Very chewable.'),
  ('Jasper', 'Did someone say "Secret Santa"? Because I have ZERO secrets.'),
  ('Jasper', 'The stockings were hung by the chimney with care... until I got there.'),
  ('Jasper', 'Nice try hiding the presents. I can smell them from here! 🎁'),
  ('Jasper', 'Rudolph''s nose is red? Mine would be red too if I got all the treats!'),

  -- Oki the Enthusiastic Reindeer
  ('Oki', 'OH MY GOSH IS THAT WRAPPING PAPER?! 🎉'),
  ('Oki', 'CHRISTMAS! CHRISTMAS! CHRISTMAAAAS!!! 🎄'),
  ('Oki', 'I LOVE EVERYONE AND EVERYTHING!!!'),
  ('Oki', 'IS IT TIME TO OPEN PRESENTS?! No? HOW ABOUT NOW?!'),
  ('Oki', 'SNOW! SNOW! Did someone say SNOW?! ❄️'),
  ('Oki', 'THIS IS THE BEST DAY EVER!!! (I say this every day)'),
  ('Oki', 'SANTA IS COMING!!! Wait, did he already come?! WHEN IS HE COMING?!'),
  ('Oki', 'I CAN HELP WRAP PRESENTS! *destroys wrapping paper*'),
  ('Oki', 'COOKIES FOR SANTA?! I''LL TASTE TEST THEM! Quality control! 🍪');

-- Insert voting questions with unlock dates spread over December
-- Starting from today (Nov 24) through Christmas
INSERT INTO voting_questions (question, unlock_date) VALUES
  ('Most likely to eat ALL the Christmas cookies before Christmas Day', NOW()),
  ('Most likely to start listening to Christmas music in July', NOW() + INTERVAL '2 days'),
  ('Most likely to already have everyone''s presents wrapped', NOW() + INTERVAL '4 days'),
  ('Most likely to accidentally spoil their own Secret Santa identity', NOW() + INTERVAL '6 days'),
  ('Most likely to cry during a Christmas movie', NOW() + INTERVAL '8 days'),
  ('Most likely to wear an ugly Christmas sweater unironically', NOW() + INTERVAL '10 days'),
  ('Most likely to re-gift something from last year', NOW() + INTERVAL '12 days'),
  ('Most likely to fall asleep during Christmas dinner', NOW() + INTERVAL '14 days'),
  ('Most likely to start opening presents at midnight on Christmas Eve', NOW() + INTERVAL '16 days'),
  ('Most likely to burn the Christmas ham/turkey', NOW() + INTERVAL '18 days'),
  ('Most likely to get caught sneaking presents early', NOW() + INTERVAL '20 days'),
  ('Most likely to wear a Santa hat 24/7 during December', NOW() + INTERVAL '22 days'),
  ('Most likely to make everyone play charades', NOW() + INTERVAL '24 days'),
  ('Most likely to get emotional about family traditions', NOW() + INTERVAL '26 days'),
  ('Most likely to spend Christmas Day in pajamas', NOW() + INTERVAL '28 days');

-- Note: Secret Santa assignments will be generated randomly by the application
-- when the first person from each group clicks to reveal their assignment
