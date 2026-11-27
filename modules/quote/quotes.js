/**
 * Kho trích dẫn song ngữ biên tập sẵn cho module quote buổi sáng 9h.
 *
 * Vì sao dùng kho biên tập sẵn thay vì gọi API + dịch tự động:
 * - API quote miễn phí không phân loại rạch ròi ngày làm việc vs ngày nghỉ, đôi
 *   khi lẫn câu tiêu cực hoặc không liên quan.
 * - Dịch máy word-by-word làm mất ẩn dụ, phép đối và sắc thái câu gốc.
 * - Mỗi câu tiếng Anh ở đây đều được biên dịch thoát ý sang tiếng Việt, kèm
 *   nguyên bản để đối chiếu; câu gốc tiếng Việt có `en: null`.
 *
 * Cấu trúc phần tử:
 *   { id, vi, en, author, note? }
 *   - w001..w095: WORKDAY_QUOTES (ngày làm việc: tập trung, kỷ luật, sáng tạo, bền bỉ)
 *   - r001..r040: WEEKEND_QUOTES (ngày nghỉ T7/CN: nghỉ ngơi, sống chậm, tái tạo năng lượng)
 */

const WORKDAY_QUOTES = [
    {
        id: "w001",
        vi: "Bạn có quyền kiểm soát tâm trí mình — chứ không phải những biến cố bên ngoài. Hãy nhận ra điều đó, và bạn sẽ tìm thấy sức mạnh.",
        en: "You have power over your mind — not outside events. Realize this, and you will find strength.",
        author: "Marcus Aurelius",
        note: "Meditations",
    },
    {
        id: "w002",
        vi: "Chướng ngại trên đường đi chính là con đường.",
        en: "The impediment to action advances action. What stands in the way becomes the way.",
        author: "Marcus Aurelius",
        note: "Meditations",
    },
    {
        id: "w003",
        vi: "Đừng lãng phí thời gian tranh cãi xem một người tốt phải như thế nào. Hãy tự mình trở thành người như vậy.",
        en: "Waste no more time arguing about what a good man should be. Be one.",
        author: "Marcus Aurelius",
        note: "Meditations",
    },
    {
        id: "w004",
        vi: "Sáng thức dậy, hãy nghĩ xem thật quý giá biết bao khi được sống, được thở, được suy nghĩ, được tận hưởng và được yêu thương.",
        en: "When you arise in the morning, think of what a precious privilege it is to be alive — to breathe, to think, to enjoy, to love.",
        author: "Marcus Aurelius",
    },
    {
        id: "w005",
        vi: "Chúng ta thường khổ sở trong tưởng tượng nhiều hơn là trong thực tế.",
        en: "We suffer more often in imagination than in reality.",
        author: "Seneca",
    },
    {
        id: "w006",
        vi: "Không phải vì mọi việc quá khó nên ta mới chùn bước; chính vì ta chùn bước nên mọi việc mới trở nên khó khăn.",
        en: "It is not because things are difficult that we do not dare; it is because we do not dare that they are difficult.",
        author: "Seneca",
    },
    {
        id: "w007",
        vi: "Vận may là điểm giao nhau giữa sự chuẩn bị kỹ lưỡng và cơ hội.",
        en: "Luck is what happens when preparation meets opportunity.",
        author: "Seneca",
    },
    {
        id: "w008",
        vi: "Hãy bắt đầu sống ngay lập tức, và xem mỗi ngày như một cuộc đời trọn vẹn.",
        en: "Begin at once to live, and count each separate day as a separate life.",
        author: "Seneca",
    },
    {
        id: "w009",
        vi: "Không có cơn gió nào thuận chiều cho kẻ không biết mình muốn cập bến nào.",
        en: "If a man knows not to which port he sails, no wind is favorable.",
        author: "Seneca",
    },
    {
        id: "w010",
        vi: "Điều làm ta bận tâm không phải bản thân sự việc, mà là cách ta nhìn nhận sự việc đó.",
        en: "It is not things that disturb us, but our judgments about those things.",
        author: "Epictetus",
    },
    {
        id: "w011",
        vi: "Trước hết hãy nói với chính mình bạn muốn trở thành người thế nào; rồi sau đó hãy làm những việc cần làm.",
        en: "First say to yourself what you would be; and then do what you have to do.",
        author: "Epictetus",
    },
    {
        id: "w012",
        vi: "Không có gì vĩ đại được tạo nên chỉ trong một sớm một chiều.",
        en: "No great thing is created suddenly.",
        author: "Epictetus",
    },
    {
        id: "w013",
        vi: "Cách duy nhất để làm nên những công việc xuất sắc là yêu lấy việc bạn đang làm.",
        en: "The only way to do great work is to love what you do.",
        author: "Steve Jobs",
    },
    {
        id: "w014",
        vi: "Hãy cứ khát khao, hãy cứ dại khờ.",
        en: "Stay hungry, stay foolish.",
        author: "Steve Jobs",
    },
    {
        id: "w015",
        vi: "Thời gian của bạn có hạn, đừng lãng phí nó để sống cuộc đời của người khác.",
        en: "Your time is limited, so don't waste it living someone else's life.",
        author: "Steve Jobs",
    },
    {
        id: "w016",
        vi: "Những người đủ điên để tin rằng mình có thể thay đổi thế giới thường chính là những người làm được điều đó.",
        en: "The people who are crazy enough to think they can change the world are the ones who do.",
        author: "Steve Jobs",
    },
    {
        id: "w017",
        vi: "Bạn không thể nối các dấu chấm khi nhìn về tương lai; bạn chỉ có thể nối chúng khi ngoái nhìn lại.",
        en: "You can't connect the dots looking forward; you can only connect them looking backwards.",
        author: "Steve Jobs",
    },
    {
        id: "w018",
        vi: "Đừng cố gắng trở thành người thành công, hãy cố gắng trở thành người có giá trị.",
        en: "Strive not to be a success, but rather to be of value.",
        author: "Albert Einstein",
    },
    {
        id: "w019",
        vi: "Giữa lòng khó khăn luôn ẩn chứa cơ hội.",
        en: "In the middle of difficulty lies opportunity.",
        author: "Albert Einstein",
    },
    {
        id: "w020",
        vi: "Trí tưởng tượng quan trọng hơn tri thức. Tri thức có giới hạn, còn trí tưởng tượng bao trùm cả thế giới.",
        en: "Imagination is more important than knowledge. Knowledge is limited. Imagination encircles the world.",
        author: "Albert Einstein",
    },
    {
        id: "w021",
        vi: "Người chưa từng mắc sai lầm là người chưa từng thử điều gì mới.",
        en: "Anyone who has never made a mistake has never tried anything new.",
        author: "Albert Einstein",
    },
    {
        id: "w022",
        vi: "Nguyên tắc đầu tiên là đừng tự lừa dối mình — và bản thân bạn lại là người dễ bị lừa nhất.",
        en: "The first principle is that you must not fool yourself — and you are the easiest person to fool.",
        author: "Richard Feynman",
    },
    {
        id: "w023",
        vi: "Tôi thà có những câu hỏi chưa có lời giải, còn hơn có những câu trả lời không được phép chất vấn.",
        en: "I would rather have questions that can't be answered than answers that can't be questioned.",
        author: "Richard Feynman",
    },
    {
        id: "w024",
        vi: "Bạn không cần phải vươn tới đỉnh mới tạo ra khác biệt; bạn có thể tạo nên giá trị ngay từ vị trí hiện tại.",
        en: "You do not have to be at the top to make a difference; you can make a difference right where you are.",
        author: "Richard Feynman",
    },
    {
        id: "w025",
        vi: "Bạn không vươn lên ngang tầm mục tiêu của mình đâu — bạn sẽ rơi xuống ngang tầm hệ thống thói quen của mình.",
        en: "You do not rise to the level of your goals. You fall to the level of your systems.",
        author: "James Clear",
        note: "Atomic Habits",
    },
    {
        id: "w026",
        vi: "Mỗi hành động bạn làm là một lá phiếu bầu cho kiểu người mà bạn muốn trở thành.",
        en: "Every action you take is a vote for the type of person you wish to become.",
        author: "James Clear",
        note: "Atomic Habits",
    },
    {
        id: "w027",
        vi: "Thói quen là lãi kép của việc tự hoàn thiện bản thân.",
        en: "Habits are the compound interest of self-improvement.",
        author: "James Clear",
        note: "Atomic Habits",
    },
    {
        id: "w028",
        vi: "Sự rõ ràng về những điều thực sự quan trọng mang lại sự rõ ràng về những điều không quan trọng.",
        en: "Clarity about what matters provides clarity about what does not.",
        author: "Cal Newport",
        note: "Deep Work",
    },
    {
        id: "w029",
        vi: "Làm việc sâu là siêu năng lực của nền kinh tế thế kỷ 21.",
        en: "The ability to perform deep work is becoming increasingly rare at exactly the same time it is becoming increasingly valuable.",
        author: "Cal Newport",
        note: "Deep Work",
    },
    {
        id: "w030",
        vi: "Đừng chỉ bận rộn, hãy tạo ra thành quả. Những gì bạn hoàn thành mới quan trọng, không phải bạn đã họp bao lâu.",
        en: "Let's not confuse motion with progress. Focus on what actually moves the needle.",
        author: "Cal Newport",
    },
    {
        id: "w031",
        vi: "Mọi lợi nhuận lớn trong cuộc đời — từ tài sản, mối quan hệ cho đến tri thức — đều đến từ lãi kép.",
        en: "All the returns in life, whether in wealth, relationships, or knowledge, come from compound interest.",
        author: "Naval Ravikant",
    },
    {
        id: "w032",
        vi: "Hãy kiên nhẫn với kết quả, nhưng quyết liệt trong hành động.",
        en: "Impatience with actions, patience with results.",
        author: "Naval Ravikant",
    },
    {
        id: "w033",
        vi: "Ham muốn là một bản hợp đồng bạn tự ký với chính mình để chấp nhận bất hạnh cho tới khi đạt được điều mình muốn.",
        en: "Desire is a contract that you make with yourself to be unhappy until you get what you want.",
        author: "Naval Ravikant",
    },
    {
        id: "w034",
        vi: "Giữa kích thích và phản hồi luôn có một khoảng trống. Trong khoảng trống ấy nằm quyền tự do lựa chọn của ta.",
        en: "Between stimulus and response there is a space. In that space is our power to choose our response.",
        author: "Viktor Frankl",
        note: "Đi tìm lẽ sống",
    },
    {
        id: "w035",
        vi: "Khi không thể thay đổi hoàn cảnh, ta buộc phải thay đổi chính mình.",
        en: "When we are no longer able to change a situation, we are challenged to change ourselves.",
        author: "Viktor Frankl",
        note: "Đi tìm lẽ sống",
    },
    {
        id: "w036",
        vi: "Người có một lý do để sống có thể chịu đựng hầu như mọi cách thức của cuộc đời.",
        en: "He who has a why to live can bear almost any how.",
        author: "Friedrich Nietzsche",
    },
    {
        id: "w037",
        vi: "Thành công không phải đích đến cuối cùng, thất bại cũng chẳng phải dấu chấm hết: lòng can đảm bước tiếp mới là điều đáng giá.",
        en: "Success is not final, failure is not fatal: it is the courage to continue that counts.",
        author: "Winston Churchill",
    },
    {
        id: "w038",
        vi: "Nếu bạn đang đi qua địa ngục, cứ bước tiếp đừng dừng lại.",
        en: "If you're going through hell, keep going.",
        author: "Winston Churchill",
    },
    {
        id: "w039",
        vi: "Sự hoàn hảo là kẻ thù của tiến bộ.",
        en: "Perfection is the enemy of progress.",
        author: "Winston Churchill",
    },
    {
        id: "w040",
        vi: "Cứ làm những gì bạn có thể, với những gì bạn đang có, ngay tại nơi bạn đang đứng.",
        en: "Do what you can, with what you have, where you are.",
        author: "Theodore Roosevelt",
    },
    {
        id: "w041",
        vi: "Hãy tin rằng bạn làm được, và thế là bạn đã đi được nửa chặng đường rồi.",
        en: "Believe you can and you're halfway there.",
        author: "Theodore Roosevelt",
    },
    {
        id: "w042",
        vi: "So sánh là kẻ đánh cắp niềm vui.",
        en: "Comparison is the thief of joy.",
        author: "Theodore Roosevelt",
    },
    {
        id: "w043",
        vi: "Không ai có thể làm bạn cảm thấy thấp kém nếu không có sự đồng ý của chính bạn.",
        en: "No one can make you feel inferior without your consent.",
        author: "Eleanor Roosevelt",
    },
    {
        id: "w044",
        vi: "Tương lai thuộc về những ai tin vào vẻ đẹp của ước mơ mình.",
        en: "The future belongs to those who believe in the beauty of their dreams.",
        author: "Eleanor Roosevelt",
    },
    {
        id: "w045",
        vi: "Bí quyết để tiến lên phía trước là bắt đầu ngay.",
        en: "The secret of getting ahead is getting started.",
        author: "Mark Twain",
    },
    {
        id: "w046",
        vi: "Hai mươi năm nữa bạn sẽ hối tiếc về những điều mình chưa làm hơn là những điều mình đã làm.",
        en: "Twenty years from now you will be more disappointed by the things that you didn't do than by the ones you did do.",
        author: "Mark Twain",
    },
    {
        id: "w047",
        vi: "Kỷ luật là cây cầu nối giữa mục tiêu và thành tựu.",
        en: "Discipline is the bridge between goals and accomplishment.",
        author: "Jim Rohn",
    },
    {
        id: "w048",
        vi: "Hoặc bạn tự điều khiển ngày mới của mình, hoặc ngày mới sẽ điều khiển bạn.",
        en: "Either you run the day, or the day runs you.",
        author: "Jim Rohn",
    },
    {
        id: "w049",
        vi: "Đừng ước mọi việc dễ dàng hơn, hãy ước bản thân mình mạnh mẽ hơn.",
        en: "Don't wish it were easier. Wish you were better.",
        author: "Jim Rohn",
    },
    {
        id: "w050",
        vi: "Bạn bỏ lỡ 100% những cú sút mình không dám thực hiện.",
        en: "You miss 100% of the shots you don't take.",
        author: "Wayne Gretzky",
    },
    {
        id: "w051",
        vi: "Đa phần mọi người bỏ lỡ cơ hội vì nó mặc đồ bảo hộ và trông giống như công việc nặng nhọc.",
        en: "Opportunity is missed by most people because it is dressed in overalls and looks like work.",
        author: "Thomas Edison",
    },
    {
        id: "w052",
        vi: "Tôi không thất bại. Tôi chỉ vừa tìm ra 10.000 cách không hiệu quả mà thôi.",
        en: "I have not failed. I've just found 10,000 ways that won't work.",
        author: "Thomas Edison",
    },
    {
        id: "w053",
        vi: "Dù bạn nghĩ mình làm được hay không làm được, bạn đều đúng cả.",
        en: "Whether you think you can, or you think you can't — you're right.",
        author: "Henry Ford",
    },
    {
        id: "w054",
        vi: "Đến với nhau là khởi đầu, ở bên nhau là tiến triển, làm việc cùng nhau là thành công.",
        en: "Coming together is a beginning, staying together is progress, and working together is success.",
        author: "Henry Ford",
    },
    {
        id: "w055",
        vi: "Mọi thứ đều có vẻ bất khả thi cho đến khi nó được hoàn thành.",
        en: "It always seems impossible until it's done.",
        author: "Nelson Mandela",
    },
    {
        id: "w056",
        vi: "Tôi không bao giờ thua. Hoặc là tôi thắng, hoặc là tôi học được bài học.",
        en: "I never lose. I either win or learn.",
        author: "Nelson Mandela",
    },
    {
        id: "w057",
        vi: "Hành trình vạn dặm bắt đầu từ một bước chân.",
        en: "A journey of a thousand miles begins with a single step.",
        author: "Lão Tử",
    },
    {
        id: "w058",
        vi: "Biết người là trí, tự biết mình mới là minh.",
        en: "Knowing others is intelligence; knowing yourself is true wisdom.",
        author: "Lão Tử",
    },
    {
        id: "w059",
        vi: "Không quan trọng bạn đi chậm thế nào, miễn là bạn đừng dừng lại.",
        en: "It does not matter how slowly you go as long as you do not stop.",
        author: "Khổng Tử",
    },
    {
        id: "w060",
        vi: "Người dời được núi bắt đầu bằng việc khuân những viên đá nhỏ.",
        en: "The man who moves a mountain begins by carrying away small stones.",
        author: "Khổng Tử",
    },
    {
        id: "w061",
        vi: "Chọn công việc bạn yêu thích, và bạn sẽ không phải làm việc một ngày nào trong đời.",
        en: "Choose a job you love, and you will never have to work a day in your life.",
        author: "Khổng Tử",
    },
    {
        id: "w062",
        vi: "Thời điểm tốt nhất để trồng một cái cây là 20 năm trước. Thời điểm tốt thứ hai là ngay bây giờ.",
        en: "The best time to plant a tree was 20 years ago. The second best time is now.",
        author: "Ngạn ngữ Trung Hoa",
    },
    {
        id: "w063",
        vi: "Thiên tài chỉ có 1% cảm hứng, 99% còn lại là mồ hôi công sức.",
        en: "Genius is one percent inspiration and ninety-nine percent perspiration.",
        author: "Thomas Edison",
    },
    {
        id: "w064",
        vi: "Đừng đợi thời cơ hoàn hảo. Hãy nắm lấy khoảnh khắc hiện tại và biến nó trở nên hoàn hảo.",
        en: "Don't wait for the perfect moment. Take the moment and make it perfect.",
        author: "Zoey Sayward",
    },
    {
        id: "w065",
        vi: "Cách chắc chắn nhất để không thất bại là quyết tâm thành công.",
        en: "The surest way not to fail is to determine to succeed.",
        author: "Richard Brinsley Sheridan",
    },
    {
        id: "w066",
        vi: "Bạn không cần phải thấy hết cả cầu thang, chỉ cần bước lên bậc đầu tiên thôi.",
        en: "You don't have to see the whole staircase, just take the first step.",
        author: "Martin Luther King Jr.",
    },
    {
        id: "w067",
        vi: "Hãy làm việc trong thầm lặng, và để thành công của bạn lên tiếng.",
        en: "Work hard in silence, let your success be your noise.",
        author: "Frank Ocean",
    },
    {
        id: "w068",
        vi: "Sẽ chẳng có gì thay đổi cho đến khi chính bạn bắt đầu thay đổi.",
        en: "Nothing will work unless you do.",
        author: "Maya Angelou",
    },
    {
        id: "w069",
        vi: "Nếu bạn không thích một điều gì đó, hãy thay đổi nó. Nếu không thể thay đổi nó, hãy thay đổi thái độ của bạn.",
        en: "If you don't like something, change it. If you can't change it, change your attitude.",
        author: "Maya Angelou",
    },
    {
        id: "w070",
        vi: "Chúng ta là kết quả của những gì ta làm lặp đi lặp lại. Bởi vậy, sự xuất sắc không phải một hành động, mà là một thói quen.",
        en: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.",
        author: "Will Durant",
        note: "Tổng hợp tư tưởng Aristotle",
    },
    {
        id: "w071",
        vi: "Mỗi buổi sáng là một trang giấy trắng. Hôm nay bạn định viết gì lên đó?",
        en: "Every morning brings new potential, but if you dwell on the misfortunes of the day before, you tend to overlook tremendous opportunities.",
        author: "Harvey Mackay",
    },
    {
        id: "w072",
        vi: "Đừng đếm ngày trôi qua, hãy khiến từng ngày đều trở nên đáng giá.",
        en: "Don't count the days, make the days count.",
        author: "Muhammad Ali",
    },
    {
        id: "w073",
        vi: "Tất cả những gì bạn từng mong muốn đều nằm ở phía bên kia của nỗi sợ.",
        en: "Everything you've ever wanted is sitting on the other side of fear.",
        author: "George Addair",
    },
    {
        id: "w074",
        vi: "Hành động là chìa khóa nền tảng dẫn tới mọi thành công.",
        en: "Action is the foundational key to all success.",
        author: "Pablo Picasso",
    },
    {
        id: "w075",
        vi: "Cảm hứng có thật đấy, nhưng nó chỉ tìm đến khi bạn đang chăm chỉ làm việc.",
        en: "Inspiration exists, but it has to find you working.",
        author: "Pablo Picasso",
    },
    {
        id: "w076",
        vi: "Một năm nữa từ hôm nay, bạn sẽ ước giá như mình đã bắt đầu từ ngày hôm nay.",
        en: "A year from now you may wish you had started today.",
        author: "Karen Lamb",
    },
    {
        id: "w077",
        vi: "Đừng đánh giá mỗi ngày bằng mùa màng bạn gặt hái, hãy đánh giá bằng những hạt giống bạn đã gieo.",
        en: "Don't judge each day by the harvest you reap but by the seeds that you plant.",
        author: "Robert Louis Stevenson",
    },
    {
        id: "w078",
        vi: "Chất lượng cuộc sống của bạn chính là chất lượng những câu hỏi bạn đặt ra cho chính mình.",
        en: "Successful people ask better questions, and as a result, they get better answers.",
        author: "Tony Robbins",
    },
    {
        id: "w079",
        vi: "Cuộc sống chỉ thực sự bắt đầu khi bạn bước ra khỏi vùng an toàn của mình.",
        en: "You never change your life until you step out of your comfort zone; change begins at the end of your comfort zone.",
        author: "Roy T. Bennett",
    },
    {
        id: "w080",
        vi: "Đừng để ngày hôm qua chiếm quá nhiều chỗ của ngày hôm nay.",
        en: "Don't let yesterday take up too much of today.",
        author: "Will Rogers",
    },
    {
        id: "w081",
        vi: "Sự khác biệt giữa người bình thường và người xuất sắc chỉ nằm ở chữ 'thêm một chút nữa'.",
        en: "The difference between ordinary and extraordinary is that little extra.",
        author: "Jimmy Johnson",
    },
    {
        id: "w082",
        vi: "Tôi là sản phẩm của những lựa chọn, không phải nạn nhân của hoàn cảnh.",
        en: "I am not a product of my circumstances. I am a product of my decisions.",
        author: "Stephen Covey",
        note: "7 Thói quen hiệu quả",
    },
    {
        id: "w083",
        vi: "Điều quan trọng nhất là giữ cho điều quan trọng nhất luôn ở vị trí quan trọng nhất.",
        en: "The main thing is to keep the main thing the main thing.",
        author: "Stephen Covey",
    },
    {
        id: "w084",
        vi: "Kiên trì không phải là một cuộc chạy nước rút; đó là hàng loạt cuộc chạy ngắn nối tiếp nhau.",
        en: "Perseverance is not a long race; it is many short races one after the other.",
        author: "Walter Elliot",
    },
    {
        id: "w085",
        vi: "Khi chưa có hướng đi rõ ràng, hãy bắt đầu bằng việc dọn sạch bàn làm việc và giải quyết việc nhỏ nhất trước mắt.",
        en: "When everything seems to be going against you, remember that the airplane takes off against the wind, not with it.",
        author: "Henry Ford",
    },
    {
        id: "w086",
        vi: "Đừng sợ tiến chậm, chỉ sợ đứng yên.",
        en: "Be not afraid of growing slowly, be afraid only of standing still.",
        author: "Ngạn ngữ Trung Hoa",
    },
    {
        id: "w087",
        vi: "Nước chảy đá mòn không phải nhờ sức mạnh, mà nhờ sự bền bỉ ngày qua ngày.",
        en: "A river cuts through rock, not because of its power, but because of its persistence.",
        author: "James N. Watkins",
    },
    {
        id: "w088",
        vi: "Có chí thì nên, có công mài sắt có ngày nên kim.",
        en: null,
        author: "Tục ngữ Việt Nam",
    },
    {
        id: "w089",
        vi: "Sống trong đời sống cần có một tấm lòng, để làm gì em biết không? Để gió cuốn đi.",
        en: null,
        author: "Trịnh Công Sơn",
    },
    {
        id: "w090",
        vi: "Hạnh phúc không phải là điểm đến, mà là từng bước chân trên hành trình bạn đang đi.",
        en: "Happiness is not a destination, it is a way of life.",
        author: "Burton Hills",
    },
    {
        id: "w091",
        vi: "Khó khăn không đến để quật ngã bạn; nó đến để giúp bạn nhận ra nội lực của chính mình.",
        en: "Difficulties are meant to rouse, not discourage. The human spirit is to grow strong by conflict.",
        author: "William Ellery Channing",
    },
    {
        id: "w092",
        vi: "Tập trung có nghĩa là biết nói 'không' với hàng trăm ý tưởng hay khác.",
        en: "Focusing is about saying no.",
        author: "Steve Jobs",
    },
    {
        id: "w093",
        vi: "Nếu bạn chỉ làm những việc dễ, cuộc đời sẽ trở nên khó khăn. Nếu bạn dám làm những việc khó, cuộc đời sẽ dần nhẹ nhàng hơn.",
        en: "If you do what is easy, your life will be hard. If you do what is hard, your life will be easy.",
        author: "Les Brown",
    },
    {
        id: "w094",
        vi: "Sự bình tĩnh là siêu năng lực của người trưởng thành.",
        en: "Calmness is the cradle of power.",
        author: "Josiah Gilbert Holland",
    },
    {
        id: "w095",
        vi: "Việc hôm nay hoàn thành tốt hơn việc ngày mai mới hoàn hảo.",
        en: "Done is better than perfect.",
        author: "Sheryl Sandberg",
    },
];

const WEEKEND_QUOTES = [
    {
        id: "r001",
        vi: "Hãy nghỉ ngơi đi; mảnh đất được nghỉ ngơi mới cho mùa màng bội thu.",
        en: "Take rest; a field that has rested gives a bountiful crop.",
        author: "Ovid",
    },
    {
        id: "r002",
        vi: "Đôi khi điều hiệu quả nhất bạn có thể làm là thư giãn hoàn toàn.",
        en: "Sometimes the most productive thing you can do is relax.",
        author: "Mark Black",
    },
    {
        id: "r003",
        vi: "Gần như mọi thứ đều sẽ chạy lại trơn tru nếu bạn rút phích cắm nó ra vài phút — kể cả chính bạn.",
        en: "Almost everything will work again if you unplug it for a few minutes, including you.",
        author: "Anne Lamott",
    },
    {
        id: "r004",
        vi: "Cảm xúc đến rồi đi như những đám mây trên bầu trời đầy gió. Hơi thở tỉnh thức chính là mỏ neo của tôi.",
        en: "Feelings come and go like clouds in a windy sky. Conscious breathing is my anchor.",
        author: "Thích Nhất Hạnh",
    },
    {
        id: "r005",
        vi: "Bước chân nhẹ nhàng thôi, bạn đang đi trên mặt đất an lành.",
        en: "Walk as if you are kissing the Earth with your feet.",
        author: "Thích Nhất Hạnh",
    },
    {
        id: "r006",
        vi: "Giây phút hiện tại là giây phút kỳ diệu duy nhất mà ta thực sự nắm giữ.",
        en: "The present moment is the only moment available to us, and it is the door to all moments.",
        author: "Thích Nhất Hạnh",
    },
    {
        id: "r007",
        vi: "Biết nghỉ ngơi cũng là một nghệ thuật sống, chẳng kém gì nghệ thuật làm việc.",
        en: "Rest is not idleness, and to lie sometimes on the grass under trees on a summer's day is by no means a waste of time.",
        author: "John Lubbock",
    },
    {
        id: "r008",
        vi: "Thời gian bạn tận hưởng khi 'lãng phí' thực ra không hề bị lãng phí chút nào.",
        en: "Time you enjoy wasting is not wasted time.",
        author: "Bertrand Russell",
    },
    {
        id: "r009",
        vi: "Ngoài giờ làm, người biết tận hưởng sự nhàn rỗi một cách thông minh mới là người hiểu trọn vẹn giá trị cuộc sống.",
        en: "If you have learned how to spend your leisure wisely, you have learned half the art of living.",
        author: "Lâm Ngữ Đường",
    },
    {
        id: "r010",
        vi: "Nghỉ ngơi và biết ơn.",
        en: "Rest and be thankful.",
        author: "William Wordsworth",
    },
    {
        id: "r011",
        vi: "Thế giới chỉ dịu dàng trở lại khi bạn cho phép chính mình chậm lại.",
        en: "When you slow down, the world slows down with you.",
        author: "Haemin Sunim",
        note: "Bước chậm lại giữa thế gian vội vã",
    },
    {
        id: "r012",
        vi: "Những khoảng lặng là nơi âm nhạc ngân vang hay nhất. Cuộc sống cũng cần những quãng nghỉ như vậy.",
        en: "Silence is the sleep that nourishes wisdom.",
        author: "Francis Bacon",
    },
    {
        id: "r013",
        vi: "Bình yên nằm ở bên trong tâm bạn. Đừng đi tìm nó ở bên ngoài.",
        en: "Peace comes from within. Do not seek it without.",
        author: "Đức Phật",
    },
    {
        id: "r014",
        vi: "Thiên nhiên không bao giờ vội vã, vậy mà mọi thứ đều hoàn thành đúng lúc.",
        en: "Nature does not hurry, yet everything is accomplished.",
        author: "Lão Tử",
    },
    {
        id: "r015",
        vi: "Mỗi cuối tuần là cơ hội để bạn trở về làm bạn với chính mình, không deadline, không vội vã.",
        en: "Weekends don't count unless you spend them doing something completely pointless.",
        author: "Bill Watterson",
    },
    {
        id: "r016",
        vi: "Đừng quên nạp lại pin cho tâm hồn; bạn không thể rót nước từ một chiếc bình đã cạn.",
        en: "You can't pour from an empty cup. Take care of yourself first.",
        author: "Ngạn ngữ",
    },
    {
        id: "r017",
        vi: "Thật tuyệt vời biết bao khi chẳng làm gì cả, và sau đó được nghỉ ngơi thêm một chút nữa.",
        en: "How beautiful it is to do nothing, and then rest afterward.",
        author: "Ngạn ngữ Tây Ban Nha",
    },
    {
        id: "r018",
        vi: "Hãy tự chiêu đãi mình một buổi sáng không đồng hồ báo thức và một ly cà phê thật chậm.",
        en: "Happiness is a warm cup of coffee and nowhere you have to be.",
        author: "Khuyết danh",
    },
    {
        id: "r019",
        vi: "Sống chậm lại, nhìn kỹ hơn, và mỉm cười nhiều hơn với những điều bình dị quanh ta.",
        en: "Slow down and enjoy life. It's not only the scenery you miss by going too fast — you also miss the sense of where you are going and why.",
        author: "Eddie Cantor",
    },
    {
        id: "r020",
        vi: "Ngủ một giấc thật ngon, ăn một bữa thật lành, và buông bỏ mọi lo toan công việc ở cửa.",
        en: "Leave work at work. Your rest is sacred.",
        author: "Khuyết danh",
    },
    {
        id: "r021",
        vi: "Một buổi chiều Chủ nhật yên ả là liều thuốc hồi phục tốt nhất cho cả tuần tới.",
        en: "A Sunday well spent brings a week of content.",
        author: "Ngạn ngữ",
    },
    {
        id: "r022",
        vi: "Hãy chăm sóc cơ thể bạn — đó là nơi duy nhất bạn phải sống trọn đời.",
        en: "Take care of your body. It's the only place you have to live.",
        author: "Jim Rohn",
    },
    {
        id: "r023",
        vi: "Niềm vui không nằm ở những thứ lớn lao hiếm hoi, mà ở cách ta thưởng thức từng điều nhỏ bé.",
        en: "Enjoy the little things, for one day you may look back and realize they were the big things.",
        author: "Robert Brault",
    },
    {
        id: "r024",
        vi: "Tâm trí cũng cần được nghỉ phép cuối tuần giống như cơ thể vậy.",
        en: "Just as the body needs sleep, the mind needs quiet days free of urgency.",
        author: "Seneca",
    },
    {
        id: "r025",
        vi: "Hãy dành cuối tuần cho những người khiến bạn cười mà chẳng cần cố gắng.",
        en: "Spend time with people who are good for your mental health.",
        author: "Khuyết danh",
    },
    {
        id: "r026",
        vi: "Tự do thực sự là có thể chẳng làm gì mà không cảm thấy áy náy.",
        en: "To do nothing at all is the most difficult thing in the world, the most difficult and the most intellectual.",
        author: "Oscar Wilde",
    },
    {
        id: "r027",
        vi: "Nếu bạn không biết cách nghỉ ngơi, bạn sẽ sớm kiệt sức trước khi kịp đi hết đường dài.",
        en: "If you get tired, learn to rest, not to quit.",
        author: "Banksy",
    },
    {
        id: "r028",
        vi: "Ánh nắng buổi sáng cuối tuần luôn dịu dàng hơn khi bạn không phải vội vã nhìn đồng hồ.",
        en: "Morning sunlight feels warmer when there is no rush to catch up with the clock.",
        author: "Khuyết danh",
    },
    {
        id: "r029",
        vi: "Buông xuống một chút nặng nề hôm qua, để lòng nhẹ nhõm đón nắng hôm nay.",
        en: null,
        author: "Tĩnh tâm cuối tuần",
    },
    {
        id: "r030",
        vi: "Hạnh phúc đôi khi chỉ đơn giản là một cuốn sách hay, một bản nhạc êm và bầu trời trong xanh ngoài cửa sổ.",
        en: "Sometimes all you need is a good book, quiet music, and an unhurried afternoon.",
        author: "Khuyết danh",
    },
    {
        id: "r031",
        vi: "Hãy lắng nghe cơ thể mình thì thầm trước khi nó phải gào lên.",
        en: "Listen to your body when it whispers, so you don't have to hear it scream.",
        author: "Ngạn ngữ",
    },
    {
        id: "r032",
        vi: "Không nhất thiết ngày nào cũng phải 'tối ưu năng suất'. Có những ngày chỉ cần được thở và thấy bình an là đủ.",
        en: "You do not have to be productive every single day to be worthy of rest.",
        author: "Khuyết danh",
    },
    {
        id: "r033",
        vi: "Sự biết ơn biến những gì ta đang có thành đủ đầy.",
        en: "Gratitude turns what we have into enough.",
        author: "Melody Beattie",
    },
    {
        id: "r034",
        vi: "Hòa mình vào thiên nhiên là cách nhanh nhất để gột rửa mệt mỏi của một tuần dài.",
        en: "Look deep into nature, and then you will understand everything better.",
        author: "Albert Einstein",
    },
    {
        id: "r035",
        vi: "Giữ một góc trời riêng cho bình yên, chẳng ai vội, chẳng việc gì gấp.",
        en: null,
        author: "Lời nhắn cuối tuần",
    },
    {
        id: "r036",
        vi: "Cười lên một chút, thở sâu một chút — cuối tuần sinh ra là để bạn được nhẹ lòng.",
        en: "Breathe in peace, breathe out stress.",
        author: "Khuyết danh",
    },
    {
        id: "r037",
        vi: "Một tách trà nóng, một câu chuyện vui bên người thân — đó mới là giàu có thực sự.",
        en: "It is not how much we have, but how much we enjoy, that makes happiness.",
        author: "Charles Spurgeon",
    },
    {
        id: "r038",
        vi: "Nghỉ ngơi hôm nay không phải là lùi bước, mà là lấy đà cho tuần mới rực rỡ hơn.",
        en: "Rest is a vital part of every great performance.",
        author: "Khuyết danh",
    },
    {
        id: "r039",
        vi: "Tắt thông báo công việc một lát cũng không sao; thế giới vẫn xoay, còn bạn thì được bình yên.",
        en: "Disconnect to reconnect.",
        author: "Ngạn ngữ hiện đại",
    },
    {
        id: "r040",
        vi: "Chúc bạn một ngày nghỉ thật trọn vẹn: ăn ngon, ngủ sâu, và chẳng phải lo nghĩ điều gì.",
        en: null,
        author: "Bot Check Đặt Cơm",
    },
];

const QUOTES_BY_ID = new Map();
const seenText = new Set();

for (const [category, list] of [
    ["workday", WORKDAY_QUOTES],
    ["weekend", WEEKEND_QUOTES],
]) {
    for (const q of list) {
        if (!q.id || !q.vi || !q.author) {
            throw new Error(`Quote thiếu trường bắt buộc: ${JSON.stringify(q)}`);
        }
        if (QUOTES_BY_ID.has(q.id)) {
            throw new Error(`Trùng quote id "${q.id}"`);
        }
        const normalizedVi = q.vi.trim().toLowerCase();
        if (seenText.has(normalizedVi)) {
            throw new Error(`Trùng nội dung quote "${q.id}": ${q.vi}`);
        }
        seenText.add(normalizedVi);
        QUOTES_BY_ID.set(q.id, { ...q, category });
    }
}

function quotesOf(category) {
    return category === "weekend" ? WEEKEND_QUOTES : WORKDAY_QUOTES;
}

/**
 * Chọn 1 câu chưa dùng trong `usedIds` của `category`.
 * Hết kho thì reset vòng mới nhưng vẫn tránh câu vừa dùng ngay trước đó.
 */
function pickNextQuote(category, usedIds = []) {
    const pool = quotesOf(category).map((q) => QUOTES_BY_ID.get(q.id));
    const usedSet = new Set(usedIds);
    let available = pool.filter((q) => !usedSet.has(q.id));
    let resetUsed = false;

    if (available.length === 0) {
        resetUsed = true;
        const lastId = usedIds[usedIds.length - 1];
        available = pool.length > 1 ? pool.filter((q) => q.id !== lastId) : pool;
    }

    const quote = available[Math.floor(Math.random() * available.length)];
    return { quote, resetUsed };
}

/**
 * Lấy 1 câu ngẫu nhiên (cho nút "Câu khác" hoặc /quote-test).
 */
function pickRandomQuote({ category = null, excludeId = null } = {}) {
    const rawPool = category ? quotesOf(category) : [...WORKDAY_QUOTES, ...WEEKEND_QUOTES];
    const pool = rawPool.map((q) => QUOTES_BY_ID.get(q.id));
    const filtered = excludeId && pool.length > 1 ? pool.filter((q) => q.id !== excludeId) : pool;
    return filtered[Math.floor(Math.random() * filtered.length)];
}

module.exports = {
    WORKDAY_QUOTES,
    WEEKEND_QUOTES,
    QUOTES_BY_ID,
    quotesOf,
    pickNextQuote,
    pickRandomQuote,
};
