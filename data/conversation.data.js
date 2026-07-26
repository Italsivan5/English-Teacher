window.CONVERSATION_DATA = {
  "levels": [
    {
      "id": "a1",
      "name": "A1 - Beginner",
      "nameHe": "רמה 1 - מתחילים",
      "color": "#6bcB77",
      "dialogues": [
        {
          "id": "a1-greetings",
          "title": "Greetings",
          "titleHe": "ברכות",
          "lines": [
            {"speaker": "bot", "text": "Hello! What is your name?", "textHe": "שלום! מה שמך?"},
            {"speaker": "user", "expected": ["my name is", "i am", "i'm"], "hint": "Say: My name is ...", "hintHe": "אמור/י: My name is ..."},
            {"speaker": "bot", "text": "Nice to meet you! How are you today?", "textHe": "נעים להכיר! מה שלומך היום?"},
            {"speaker": "user", "expected": ["i am fine", "i'm fine", "good", "great", "i am good", "i'm good"], "hint": "Say: I am fine, thank you", "hintHe": "אמור/י: I am fine, thank you"},
            {"speaker": "bot", "text": "Great! Goodbye and see you soon!", "textHe": "נהדר! להתראות ונתראה בקרוב!"}
          ]
        },
        {
          "id": "a1-family",
          "title": "Talking About Family",
          "titleHe": "מדברים על המשפחה",
          "lines": [
            {"speaker": "bot", "text": "Do you have a brother or a sister?", "textHe": "יש לך אח או אחות?"},
            {"speaker": "user", "expected": ["yes i have", "no i don't", "i have a", "i don't have"], "hint": "Say: Yes, I have a brother / No, I don't", "hintHe": "אמור/י: Yes, I have a brother / No, I don't"},
            {"speaker": "bot", "text": "That's nice! What is your mother's name?", "textHe": "יופי! מה שם אמא שלך?"},
            {"speaker": "user", "expected": ["my mother's name is", "her name is"], "hint": "Say: My mother's name is ...", "hintHe": "אמור/י: My mother's name is ..."},
            {"speaker": "bot", "text": "Thank you for telling me about your family!", "textHe": "תודה שסיפרת לי על המשפחה שלך!"}
          ]
        }
      ]
    },
    {
      "id": "a2",
      "name": "A2 - Elementary",
      "nameHe": "רמה 2 - יסודי",
      "color": "#4d96ff",
      "dialogues": [
        {
          "id": "a2-shopping",
          "title": "At the Shop",
          "titleHe": "בחנות",
          "lines": [
            {"speaker": "bot", "text": "Hello! How can I help you today?", "textHe": "שלום! איך אפשר לעזור לך היום?"},
            {"speaker": "user", "expected": ["i want", "i need", "can i have", "i would like"], "hint": "Say: I want an apple, please", "hintHe": "אמור/י: I want an apple, please"},
            {"speaker": "bot", "text": "Sure! Anything else?", "textHe": "בטח! עוד משהו?"},
            {"speaker": "user", "expected": ["no thank you", "no thanks", "yes please", "that's all"], "hint": "Say: No, thank you", "hintHe": "אמור/י: No, thank you"},
            {"speaker": "bot", "text": "Here you go. Have a nice day!", "textHe": "בבקשה. שיהיה לך יום נעים!"}
          ]
        },
        {
          "id": "a2-school",
          "title": "At School",
          "titleHe": "בבית הספר",
          "lines": [
            {"speaker": "bot", "text": "What is your favorite subject at school?", "textHe": "מה מקצוע הלימוד האהוב עליך?"},
            {"speaker": "user", "expected": ["my favorite subject is", "i like"], "hint": "Say: My favorite subject is English", "hintHe": "אמור/י: My favorite subject is English"},
            {"speaker": "bot", "text": "That's great! Who is your teacher?", "textHe": "נהדר! מי המורה שלך?"},
            {"speaker": "user", "expected": ["my teacher is", "her name is", "his name is"], "hint": "Say: My teacher is ...", "hintHe": "אמור/י: My teacher is ..."},
            {"speaker": "bot", "text": "Sounds like a wonderful class!", "textHe": "נשמעת כמו כיתה נפלאה!"}
          ]
        }
      ]
    },
    {
      "id": "b1",
      "name": "B1 - Intermediate",
      "nameHe": "רמה 3 - בינוני",
      "color": "#ff9f45",
      "dialogues": [
        {
          "id": "b1-weekend",
          "title": "Talking About the Weekend",
          "titleHe": "מדברים על סוף השבוע",
          "lines": [
            {"speaker": "bot", "text": "What did you do last weekend?", "textHe": "מה עשית בסוף השבוע האחרון?"},
            {"speaker": "user", "expected": ["i played", "i watched", "i went", "i visited", "i studied"], "hint": "Say: I went to the park with my friends", "hintHe": "אמור/י: I went to the park with my friends"},
            {"speaker": "bot", "text": "That sounds fun! Do you have plans for next weekend?", "textHe": "נשמע כיף! יש לך תוכניות לסוף השבוע הבא?"},
            {"speaker": "user", "expected": ["i am going to", "i will", "i plan to"], "hint": "Say: I am going to visit my grandmother", "hintHe": "אמור/י: I am going to visit my grandmother"},
            {"speaker": "bot", "text": "That sounds like a great plan!", "textHe": "נשמעת כמו תוכנית נהדרת!"}
          ]
        },
        {
          "id": "b1-hobbies",
          "title": "Hobbies and Free Time",
          "titleHe": "תחביבים וזמן פנוי",
          "lines": [
            {"speaker": "bot", "text": "What do you like to do in your free time?", "textHe": "מה אתה אוהב לעשות בזמן הפנוי שלך?"},
            {"speaker": "user", "expected": ["i like to", "i enjoy", "i love"], "hint": "Say: I like to play video games", "hintHe": "אמור/י: I like to play video games"},
            {"speaker": "bot", "text": "How long have you been doing that?", "textHe": "כמה זמן אתה עושה את זה?"},
            {"speaker": "user", "expected": ["i have been", "for", "since"], "hint": "Say: I have been doing it for two years", "hintHe": "אמור/י: I have been doing it for two years"},
            {"speaker": "bot", "text": "That's a great hobby!", "textHe": "זה תחביב נהדר!"}
          ]
        }
      ]
    },
    {
      "id": "b2",
      "name": "B2 - Upper-Intermediate",
      "nameHe": "רמה 4 - בינוני-גבוה",
      "color": "#9b5de5",
      "dialogues": [
        {
          "id": "b2-opinions",
          "title": "Sharing Opinions",
          "titleHe": "שיתוף דעות",
          "lines": [
            {"speaker": "bot", "text": "What do you think about learning English?", "textHe": "מה דעתך על לימוד אנגלית?"},
            {"speaker": "user", "expected": ["i think", "in my opinion", "i believe"], "hint": "Say: I think it is very important", "hintHe": "אמור/י: I think it is very important"},
            {"speaker": "bot", "text": "Why do you think that?", "textHe": "למה אתה חושב כך?"},
            {"speaker": "user", "expected": ["because"], "hint": "Say: Because it helps me travel and communicate", "hintHe": "אמור/י: Because it helps me travel and communicate"},
            {"speaker": "bot", "text": "That's a very good point!", "textHe": "זו נקודה מצוינת!"}
          ]
        },
        {
          "id": "b2-future-plans",
          "title": "Future Plans",
          "titleHe": "תוכניות לעתיד",
          "lines": [
            {"speaker": "bot", "text": "What do you want to be when you grow up?", "textHe": "מה תרצה להיות כשתגדל?"},
            {"speaker": "user", "expected": ["i want to be", "i would like to be", "i hope to be"], "hint": "Say: I want to be an engineer", "hintHe": "אמור/י: I want to be an engineer"},
            {"speaker": "bot", "text": "That's an exciting goal! What will you need to study?", "textHe": "מטרה מרגשת! מה תצטרך ללמוד?"},
            {"speaker": "user", "expected": ["i will need to", "i need to study", "i have to study"], "hint": "Say: I will need to study science and math", "hintHe": "אמור/י: I will need to study science and math"},
            {"speaker": "bot", "text": "You can achieve anything with hard work!", "textHe": "אתה יכול להשיג הכל עם עבודה קשה!"}
          ]
        }
      ]
    },
    {
      "id": "c1",
      "name": "C1 - Advanced",
      "nameHe": "רמה 5 - מתקדם",
      "color": "#ef476f",
      "dialogues": [
        {
          "id": "c1-debate",
          "title": "Debating an Idea",
          "titleHe": "דיון בנושא",
          "lines": [
            {"speaker": "bot", "text": "Some people say technology makes us less social. Do you agree?", "textHe": "יש אומרים שהטכנולוגיה הופכת אותנו לפחות חברותיים. אתה מסכים?"},
            {"speaker": "user", "expected": ["i agree", "i disagree", "on the one hand", "however"], "hint": "Say: I agree, however it also connects people", "hintHe": "אמור/י: I agree, however it also connects people"},
            {"speaker": "bot", "text": "That's an interesting perspective. Can you give an example?", "textHe": "זו נקודת מבט מעניינת. אתה יכול לתת דוגמה?"},
            {"speaker": "user", "expected": ["for example", "for instance"], "hint": "Say: For example, video calls help families stay close", "hintHe": "אמור/י: For example, video calls help families stay close"},
            {"speaker": "bot", "text": "Excellent point, thank you for sharing!", "textHe": "נקודה מצוינת, תודה ששיתפת!"}
          ]
        },
        {
          "id": "c1-interview",
          "title": "Job Interview Practice",
          "titleHe": "תרגול ראיון עבודה",
          "lines": [
            {"speaker": "bot", "text": "Tell me about yourself.", "textHe": "ספר לי על עצמך."},
            {"speaker": "user", "expected": ["my name is", "i am", "i study"], "hint": "Say: My name is ... and I am studying...", "hintHe": "אמור/י: My name is ... and I am studying..."},
            {"speaker": "bot", "text": "What are your strengths?", "textHe": "מה החוזקות שלך?"},
            {"speaker": "user", "expected": ["i am good at", "my strength is", "i am"], "hint": "Say: I am good at solving problems", "hintHe": "אמור/י: I am good at solving problems"},
            {"speaker": "bot", "text": "Thank you, that was a great answer!", "textHe": "תודה, זו הייתה תשובה מצוינת!"}
          ]
        }
      ]
    }
  ]
}
;
