"use strict";


function MenuNewsBuild2( m_id, event, allow_only_this_delete ){

var menu=[];
    
if (typeof allow_only_this_delete == 'undefined') {
    var allow_only_this_delete = false;
}



    menu[1]='<a href="' + dle_root + dle_admin + '?mod=editnews&action=editnews&id=' + m_id + '" target="_blank">' + menu_full + '</a>';


if (allow_dle_delete_news) {

    menu[2]='<a onclick="sendNotice (\'' + m_id + '\'); return false;" href="#">' + dle_notice + '</a>';
    if( allow_dle_delete_news != 2 )
        menu[3]='<a onclick="dle_news_delete (\'' + m_id + '\'); return false;" href="#">' + dle_del_news + '</a>';

} else if (allow_only_this_delete) {
    menu[2] = '<a onclick="dle_news_delete (\'' + m_id + '\'); return false;" href="#">' + dle_del_news + '</a>';
}

return menu;
};

/**
 * Swiper For Cards
 */
const setSlider = () => {
    let sw_cls = [];
    if ($('.icp_sw').length > 0) {
        $('.icp_sw').each(function (indx, el) {
            let cl = 'sw' + (indx + 1) + '_cls';
            sw_cls.push(cl);
            $(el).addClass(cl);
        })
        for (let cl of sw_cls) {
            let target = '.icp_sw.' + cl;
            new Swiper(target, {
                slidesPerView: 1,
                spaceBetween: 10,
                pagination: {
                    el: target + ' .icp_sw_pag',
                    type: 'bullets',
                },
            })
        }
    }
};
document.addEventListener('DOMContentLoaded', () => {
    setSlider();
});
function getCookie(name, json=false) {
  if (!name) {
    return undefined;
  }

  let matches = document.cookie.match(new RegExp(
    "(?:^|; )" + name.replace(/([.$?*|{}()\[\]\\\/+^])/g, '\\$1') + "=([^;]*)"
  ));
  if (matches) {
    let res = decodeURIComponent(matches[1]);
    if (json) {
      try {
        return JSON.parse(res);
      }
      catch(e) {}
    }
    return res;
  }

  return undefined;
}

function setCookie(name, value, options = {path: '/'}) {
 
  if (!name) {
    return;
  }

  options = options || {};

  if (options.expires instanceof Date) {
    options.expires = options.expires.toUTCString();
  }

  if (value instanceof Object) {
    value = JSON.stringify(value);
  }
  let updatedCookie = encodeURIComponent(name) + "=" + encodeURIComponent(value);
  for (let optionKey in options) {
    updatedCookie += "; " + optionKey;
    let optionValue = options[optionKey];
    if (optionValue !== true) {
      updatedCookie += "=" + optionValue;
    }
  }
  document.cookie = updatedCookie;
}


$(function () {

    $(document).on( 'scroll.auto_paginate', function(){
        if( !$(".auto_paginate").length || process_load == 1 ) {console.log( $(".auto_paginate").length , process_load );return;}
        console.log('proccess')
        if( $(".auto_paginate").offset().top <= $(document).scrollTop()+$(window).height()+1000 ) {
            process_load = 1;
            numpage = numpage + 1;
            if( filter_active )
                filter(numpage, 'pagination2')
            else
                load_posts(numpage)
            console.log('start')
        }

    })
    
    if( sort_cache && sort_cache > 0 ) {
        $(".sort-by__opener span").text( $('.sort-by__val[data-value='+sort_cache+']').text() );
        $( '.sort-by__val' ).removeClass( 'active' );
        $('.sort-by__val[data-value='+sort_cache+']').addClass('active');
    }

    /**
     * Modals
     */
    var modal = new Modal({
        beforeOpen: function (modalInstance) {
            const $img = $(modalInstance.openedWindow).find('.img-bot img');
            if ($img.length) {
              $img.attr('src', '/index.php?controller=antibot&t=' + Date.now());
            }
          }
    });

//Навигация когда нет фильтра

    if ($(".catalog__more-btn").length && !$(".filter").length) {
        numpage = 1, process_load;
        $(document).on("click", ".catalog__more-btn", function () {

            if( $(".filter_start_paginate").length  ) {
                numpage = 2;
                $(".ajax_content").after( '<div class="auto_paginate"></div>' );
                load_posts(numpage);
                $(document).on( 'scroll.auto_paginate', function(){
                    if( !$(".auto_paginate").length || process_load == 1 ) {console.log( $(".auto_paginate").length , process_load );return;}
                    console.log('proccess')
                    if( $(".auto_paginate").offset().top <= $(document).scrollTop()+$(window).height()+1000 ) {
                        process_load = 1;
                        numpage = numpage + 1;
                        if( filter_active )
                            filter(numpage, 'pagination2')
                        else
                            load_posts(numpage)
                        console.log('start')
                    }

                })

                return;
            }
            if (process_load) return;
            process_load = 1;
            numpage = numpage + 1
            // filter( numpage, 'pagination2' )
            $.post($(".pagination__next").prop('href'), {result: 'content'}, function (data) {
                // HideLoading()
                var data = data.split("|||")
                $(".ajax_content").append(data[0]);
                $(".pagination,.catalog__more-btn").remove();
                // $(".ajax_content").after( data[1] )
                $(".ajax_content").after('<div class="auto_paginate"></div>')

                process_load = 0;

            })
        })

    }

    //Навигация когда нет фильтра

    $(".header__search svg").on("click touchstart", function(){
       $(".header__search").trigger("submit");
    });

    $(".header__search").on("submit", function(){
        if( !$(".ajax_content").length ) {
          location.href = '/?mod=filter&phone='+$("[name=search-profile]").val();
          return false;
        }
        $.post("/index.php?controller=ajax", {
            mod: 'filter',
            phone: $("[name=search-profile]").val()
        }, function (data) {
            $(".ajax_content").html(data[0]);
          $(document).off( 'scroll.auto_paginate' )
              $(".pagination, .catalog__more-btn").remove();
            $(".ajax_content").after(data[1]);
            $(".counter").html(data[2]);
        }, 'json');
        return false;
    });

    /**
     * Header search
     */

    $('.header__search-btn').on('click', function () {
        $('.header__search').slideToggle(250);
        $(this).toggleClass('active');
    });
    window.addEventListener('click', function (e) {
        var target = e.target;
        if (!target.closest('.header')) {
            $('.header__search-btn').removeClass('active');
            $('.header__search').slideUp(250);
        }
    });
    /**
     * Text editor
     */

    if (typeof Quill !== "undefined") {
        var toolbarOptions = [['bold', 'italic', 'underline'], ['blockquote', 'code-block'], [{
            'header': 1
        }, {
            'header': 2
        }], [{
            'list': 'ordered'
        }, {
            'list': 'bullet'
        }], [{
            'indent': '-1'
        }, {
            'indent': '+1'
        }], [{
            'align': []
        }], ['clean']];
        var quill = new Quill('.editor__container', {
            modules: {
                toolbar: toolbarOptions
            },
            theme: 'snow'
        });
    }

    /**
     * Scroll to top button
     */

    var toTopBtn = $('.to-top');
    $(window).on('scroll', function () {
        if ($(window).scrollTop() > $(window).height()) {
            toTopBtn.addClass('showed');
        } else {
            toTopBtn.removeClass('showed');
        }
    });
    toTopBtn.on('click', function (e) {
        e.preventDefault();
        $("body,html").animate({
            scrollTop: 0
        }, 1);
    });

    /**
     * Header menu
     */

    var menuBtn = document.querySelector('.header__menu-btn');
    var accBtn = document.querySelector('.account-btn');
    var header = document.querySelector('.header');
    var menu = document.querySelector('.header__menu');
    var isMenuBtnAnimated = false;
    var isMenuShowed = false;
    menuBtn.addEventListener('click', function (e) {
        if (isMenuBtnAnimated) return;
        isMenuBtnAnimated = true;
        if (!this.classList.contains('cross')) {
            crossBtn();
            openMobileMenu();
        } else {
            burgerBtn();
            if (isMenuShowed) {
                closeMobileMenu();
            }
        }
    });
    if (accBtn) {
        var ddInterval = null;
        accBtn.addEventListener('mouseenter', function () {
            if (!header.classList.contains('expanded')) {
                openMobileMenu();
                accBtn.classList.add('showed');
            }
        });
        accBtn.addEventListener('mousemove', function () {
            window.clearTimeout(ddInterval);
        });
        menu.addEventListener('mousemove', function () {
            window.clearTimeout(ddInterval);
        });
        accBtn.addEventListener('mouseleave', function () {
            if (header.classList.contains('expanded')) {
                ddInterval = window.setTimeout(function () {
                    closeMobileMenu();
                    accBtn.classList.remove('showed');
                }, 300);
            }
        });
        menu.addEventListener('mouseleave', function () {
            if (header.classList.contains('expanded')) {
                ddInterval = window.setTimeout(function () {
                    closeMobileMenu();
                    accBtn.classList.remove('showed');
                }, 300);
            }
        });
    }
    window.addEventListener('click', function (e) {
        if (window.innerWidth > 992) {
            return;
        }
        var target = e.target;
        if (!target.closest('.header__menu') && !target.closest('.header__menu-btn')) {
            burgerBtn();
            closeMobileMenu();
        }
    });

    //btn to cross
    function crossBtn() {
        menuBtn.classList.add('compress');
        menuBtn.addEventListener('transitionend', function () {
            menuBtn.classList.add('cross');
            requestAnimationFrame(function () {
                menuBtn.addEventListener('transitionend', function () {
                    isMenuBtnAnimated = false;
                }, {
                    once: true
                });
            });
        }, {
            once: true
        });
    }

    //btn to burger
    function burgerBtn() {
        menuBtn.classList.remove('cross');
        menuBtn.addEventListener('transitionend', function () {
            menuBtn.classList.remove('compress');
            menuBtn.addEventListener('transitionend', function () {
                isMenuBtnAnimated = false;
            }, {
                once: true
            });
        }, {
            once: true
        });
    }

    //open menu
    function openMobileMenu() {
        header.classList.add('expanded');
        menu.style.height = menu.scrollHeight + 'px';
        isMenuShowed = true;
    }

    //close menu
    function closeMobileMenu() {
        header.classList.remove('expanded');
        menu.style.height = '';
        isMenuShowed = false;
    }

    /**
     * Header dropdown links
     */

    document.querySelectorAll('.header__links-dd').forEach(function (subnav) {
        // let span = subnav.querySelector('a');
        var interval = null;
        subnav.addEventListener('mouseenter', function () {
            subnav.classList.add('showed');
        });
        subnav.addEventListener('mousemove', function () {
            window.clearTimeout(interval);
        });
        subnav.addEventListener('mouseleave', function () {
            interval = window.setTimeout(function () {
                subnav.classList.remove('showed');
            }, 300);
        });
    });

    /**
     * Items sliders
     */

    var mediaSM = window.matchMedia("(max-width: 768px)");
    if (!mediaSM.matches) {
        var newSlider = new Swiper(document.querySelector('.new__slider'), {
            spaceBetween: 20,
            slidesPerView: 1,
            lazy: true,
            navigation: {
                nextEl: ".new__items .slider-arrow--next",
                prevEl: ".new__items .slider-arrow--prev"
            },
            breakpoints: {
                576: {
                    slidesPerView: 2
                },
                992: {
                    slidesPerView: 3
                },
                1200: {
                    slidesPerView: 4
                }
            }
        });
        var verifiedSlider = new Swiper(document.querySelector('.verified__slider'), {
            spaceBetween: 20,
            slidesPerView: 1,
            lazy: true,
            navigation: {
                nextEl: ".verified__items .slider-arrow--next",
                prevEl: ".verified__items .slider-arrow--prev"
            },
            breakpoints: {
                576: {
                    slidesPerView: 2
                },
                992: {
                    slidesPerView: 3
                },
                1200: {
                    slidesPerView: 4
                }
            }
        });
    }

    /**
     * Smooth scroll to anchor
     */

    $("body").on('click', '[href*="#"]', function (e) {
        var fixed_offset = 100;
        if ($(this.hash).length > 0 && !$(this).closest(".pagination__list").length) {
            $('html,body').stop().animate({
                scrollTop: $(this.hash).offset().top - fixed_offset
            }, 1000);
            e.preventDefault();
        }
    });


    /**
     * Product card slider
     */

    var cardThumb = new Swiper(document.querySelector('.prod-card__thumb'), {
        spaceBetween: 10,
        slidesPerView: 4,
        // watchSlidesProgress: true,
        loop: true,
        lazy: true,
        breakpoints: {
            441: {
                slidesPerView: 5
            },
            577: {
                slidesPerView: 6
            },
            769: {
                slidesPerView: 8
            },
            997: {
                slidesPerView: 6
            },
            1201: {
                slidesPerView: 8
            }
        }
    });
    new Swiper(document.querySelector('.prod-card__slider'), {
        spaceBetween: 10,
        slidesPerView: 1,
        loop: true,
        lazy: true,
        navigation: {
            nextEl: ".prod-card .slider-arrow--next",
            prevEl: ".prod-card .slider-arrow--prev"
        },
        thumbs: {
            swiper: cardThumb,
            clickable: true
        }
    });

    /**
     * Hidden phone number
     */

    // $(document).on('click', '.hidden-phone', function () {
    //     $(this).find('span').fadeOut(250);
    //     $(this).find('a').fadeOut(0).css('display', 'flex').fadeIn(250);
    // });


    /**
     * Description cropped text
     */
/*
    document.querySelectorAll('.prod-card__desc').forEach(function (wrap) {
        var text = wrap.querySelector('.prod-card__desc-text');
        var btn = wrap.querySelector('.prod-card__desc-more-btn');
        var curHeight = text.offsetHeight;
        var fullHeight = text.scrollHeight;
        if (fullHeight - 2 > curHeight) {
            btn.style.visibility = 'visible';
        } else {
            btn.style.display = 'none';
        }
        btn.addEventListener('click', function () {
            text.style.maxHeight = fullHeight + 'px';
            text.addEventListener('transitionend', function () {
                text.style.maxHeight = 'initial';
            });
            btn.style.opacity = 0;
            btn.addEventListener('transitionend', function () {
                btn.style.display = 'none';
            });
        });
        window.addEventListener('resize', function () {
            curHeight = text.offsetHeight;
            fullHeight = text.scrollHeight;
            if (fullHeight - 2 > curHeight) {
                btn.style.display = 'block';
            } else {
                btn.style.display = 'none';
            }
        });
    });*/

    /**
     * More preferences
     */

    $('.prod-preferences').each(function () {
        var btn = $(this).find('.prod-preferences__more-btn');
        var items = $(this).find('.preference');
        btn.on('click', function () {
            var timer = 250;
            items.each(function () {
                if ($(this).is(":hidden")) {
                    $(this).fadeIn(timer);
                    timer += 100;
                }
            });
            btn.fadeOut(250);
        });
    });

    /**
     * Filling sections
     */

    if (window.innerWidth < 992) {
        $('.filling-section').each(function () {
            var btn = $(this).find('.filling-section__title');
            var content = $(this).find('.filling-section__content');
            btn.on('click', function () {
                btn.toggleClass('opened');
                content.slideToggle(500);
            });
        });
    }

    /**
     * Choose all profiles
     */

    $('.profiles-list__choose-all input').on("change", function () {
        if (this.checked) {
            $('.profile-card .checkbox input').prop('checked', true);
        } else {
            $('.profile-card .checkbox input').prop('checked', false);
        }
    });
    $('.profile-card .checkbox input').on("change", function () {
        if (!this.checked) {
            $('.profiles-list__choose-all input').prop('checked', false);
        }
    });


    /**
     * Input mask
     */

    document.querySelectorAll('input').forEach(function (input) {
        addMask(input);
    });

    function addMask(input) {
        var patternMask;
        switch (input.getAttribute('name')) {
            case 'phone':
            case 'searchphone':
            case 'addphone[]':
            case 'xfield[what]':
            case 'whatsapp':
            case 'xfield[mobile]':
                patternMask = new IMask(input, {
                    mask: '+{7} (000) 000-00-00',
                    lazy: true,
                    placeholderChar: '_'
                });
                input.addEventListener('focus', function () {
                    patternMask.updateOptions({
                        lazy: false
                    });
                }, true);
                input.addEventListener('blur', function () {
                    patternMask.updateOptions({
                        lazy: true
                    });
                    if (!patternMask.masked.rawInputValue) {
                        patternMask.value = '';
                    }
                }, true);
                patternMask.on('accept', () => $(patternMask.el.input).removeClass("isComplete"));
                patternMask.on('complete', function () {
                    $(patternMask.el.input).addClass("isComplete")
                });
                break;
            case 'telegram':
                patternMask = new IMask(input, {
                    mask: /^[@]\w{0,}$/
                });
                input.addEventListener('focus', function () {
                    patternMask.updateOptions({
                        lazy: false
                    });
                    patternMask.value = '@';
                }, true);
                input.addEventListener('blur', function () {
                    if (!patternMask.masked.rawInputValue || patternMask.masked.rawInputValue === '@') {
                        patternMask.value = '';
                    }
                }, true);
                break;
            case 'age':
                patternMask = new IMask(input, {
                    mask: Number,
                    min: 18,
                    max: 99
                });
                break;
            case 'height':
            case 'weight':
                patternMask = new IMask(input, {
                    mask: /^\d{0,3}$/
                });
                break;
            case 'date':
                patternMask = new IMask(input, {
                    mask: Date,
                    pattern: 'd{/}`m{/}`Y',
                    lazy: true,
                    format: function format(date) {
                        var day = date.getDate();
                        var month = date.getMonth() + 1;
                        var year = date.getFullYear();
                        if (day < 10) day = "0" + day;
                        if (month < 10) month = "0" + month;
                        return [day, month, year].join('/');
                    },
                    parse: function parse(str) {
                        var yearMonthDay = str.split('/');
                        var date = new Date(yearMonthDay[2], yearMonthDay[1] - 1, yearMonthDay[0]);
                        return date;
                    },
                    min: new Date(2000, 0, 1),
                    max: new Date()
                });
                break;
            default:
                break;
        }
    }

    /**
     * Profile Cards
     */

    /*$('.profile-card').each(function () {
      var infoOpener = $(this).find('.profile-card__info-btn');
      var infoWrap = $(this).find('.profile-card__info-wrap');
      infoOpener.on('click', function () {
        infoOpener.toggleClass('opened');
        infoWrap.slideToggle(250);
      });
    });*/

    /**
     * Mobile Sidebar
     */

    $('.cabinet-sidebar').each(function () {
        var btn = $(this).find('.cabinet-sidebar__current');
        var wrap = $(this).find('.cabinet-sidebar__wrap');
        btn.on('click', function () {
            btn.toggleClass('opened');
            wrap.slideToggle(250);
        });
    });


    /**
     * Filter btns
     */

    if ($('.filter .checkbox input:checked').length > 0) {
        $('.filter__reset').fadeIn();
    }
    $('.filter .checkbox input').on('change', function () {
        $('.filter__apply').fadeIn();
        if ($('.filter .checkbox input:checked').length > 0) {
            $('.filter__reset').fadeIn();
        } else {
            $('.filter__reset').fadeOut();
        }
    });


    /**
     * Response to review
     */

    $('.prod-reviews__item').each(function () {
        let btn = $(this).find('.prod-reviews__item-edit, .prod-reviews__item-reply');
        let form = $(this).find('.comment-reply');
        let answer;

        if (btn.length > 0 && form.length > 0) {
            answer = $(this).find('.prod-reviews__item-answer .prod-reviews__item-text');

            if (answer.length > 0) {
                form.find('textarea').val($.trim(answer.text()));
            }

            btn.on('click', function () {
                form.find('textarea').focus();
                if (form.is(":hidden")) {
                    form.css("display", "flex").hide().slideDown(250);
                }
            });
        }
    });
});


function updateSecCode(imgElement) {
    // Добавляем уникальный параметр для сброса кеша
    const timestamp = new Date().getTime();
    imgElement.src = "/index.php?controller=antibot&t=" + timestamp;
    return false;
}


function doFavorites2(a, del) {
    ShowLoading("");
    $.get("/index.php?controller=ajax&mod=favorites", {
        fav_id: a,
        action: $(".fav-id-" + a).data("type"),
        skin: dle_skin,
        alert: '',
        user_hash: dle_login_hash
    }, function (c) {
        HideLoading("");
        if (del) {
            $(".fav-id-" + a).closest(".cards-col").remove();
        } else if ($(".fav-id-" + a).hasClass("active")) {
            $(".fav-id-" + a).removeClass("active").data("type", "plus");
        } else {
            $(".fav-id-" + a).addClass("active").data("type", "minus");
        }
    });
    return !1
}


$('.show_text').on('click', function () {    
    if($(this).hasClass("active")){
        $(this).text("Показать текст").removeClass("active");
        $(".about__content").removeClass("active");
    }
    else
    {
        $(this).text("Скрыть текст").addClass("active");
        $(".about__content").addClass("active");
    }
    
});

$('.age_confirm_button').click(function() {
    $(".age_confirm").fadeOut();
});


// account-shortstory popup. add profile to top by time
function initDatePickers($context) {
    $context.find('.top-popup-date-field').Zebra_DatePicker({
        format: 'd.m.Y',
		months: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
		days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
		show_select_today: 'Сегодня',
		lang_clear_date: 'Очистить',
		show_icon: true,
		default_position: 'below',
	});

	$context.find('.top-popup-time-field').Zebra_DatePicker({
		format: 'H:i',
		show_select_today: 'Сегодня',
		lang_clear_date: 'Очистить',
		show_icon: true,
		default_position: 'below',
        enabled_minutes: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]
	});
}

initDatePickers($(document));
function cleanDatePicker($card) {
    $card.find('.top-popup-date-field, .top-popup-time-field').each(function () {
        let $input = $(this);

        if ($input.parent('.Zebra_DatePicker_Icon_Wrapper').length) {
            $input.unwrap();
        }

        $input.siblings('.Zebra_DatePicker_Icon').remove();

        $input.removeAttr('style');
    });
}

function updateTopIndexes($form) {
    $form.find('.top-popup-card').each(function(i) {
        let $card = $(this);
        let $date = $card.find('.top-popup-date-field');
        let $time = $card.find('.top-popup-time-field');
        let $checkbox = $card.find('input[type=checkbox]');
        let forDay = $checkbox.is(':checked');

        $time.attr('name', 'top_data_time[' + i + ']');
        $checkbox.attr('name', 'for_day[' + i + ']');

        $card.find('.top-popup-card-item-date').toggle(!forDay);

        $date.prop('required', !forDay);

        if (forDay) {
            $date.removeAttr('name');
        } else {
            $date.attr('name', 'top_data[' + i + ']');
        }
    });
}

$(document).on('click', '.top-popup-more .button', function () {
    let $form = $(this).closest('form');
    let $lastCard = $form.find('.top-popup-card').last();
    let $newCard = $lastCard.clone();

    $newCard.find('input[type=text]').val('');
    $newCard.find('input[type=checkbox]').prop('checked', false);

    cleanDatePicker($newCard);

    $form.find('.top-popup-cards').append($newCard);

    updateTopIndexes($form);

    initDatePickers($newCard);
});

$(document).on('click', '[data-modal-id=top-modal] .top-popup-card-close', function () {
    let $form = $(this).closest('form');

    if ($form.find('.top-popup-card').length > 1) {
        $(this).closest('.top-popup-card').remove();
    }

    updateTopIndexes($form);
});

$(document).on('change', '[data-modal-id=top-modal] input[type=checkbox]', function () {
    updateTopIndexes($(this).closest('form'));
});

$('.top-disable-modal .top-popup-card-item-checkbox input').on('change', function() {
    const dateField = $(this).parents('.top-popup-card-items').find('.top-popup-date-field');

    if ($(this).is(':checked')) {
        dateField.prop('disabled', true).prop('required', false);
    } else {
        dateField.prop('disabled', false).prop('required', true);
    }
});

$(document).on('change', '[data-modal-id=top-popup-edit] input[name=for_day]', function () {
    let $modal = $(this).closest('[data-modal-id=top-popup-edit]');
    let $date = $modal.find('.top-popup-date-field');

    $modal.find('.top-popup-card-item-date').toggle(!this.checked);

    $date.prop('required', !this.checked);

    if (this.checked) {
        $date.removeAttr('name');
    } else {
        $date.attr('name', 'top_data');
    }
});

function top_plan_cancel( id, that ) {

    DLEconfirm( 'Вы действительно хотите отменить запланированное поднятие в топ?', dle_confirm, function(){

        $.post('/panel/', {top_cancel:id}, function(data){
            if( data == 'ok' )
                $(that).parents(".profile-card__top-list-item").remove()
            else if( data ) DLEalert( data, dle_info )
        })

    })

    return false;
}

function top_plan_edit( id, date, type ) {

    let d = date.split(" ");
    let $modal = $("[data-modal-id=top-popup-edit]");

    $modal.find(".top-popup-date-field").val(d[0]);
    $modal.find("[name=top_data_time]").val(d[1]);
    $modal.find("[name=top_id_edit]").val(id);
    $modal.find("[name=for_day]").prop('checked', type == 3).trigger('change');

    return false;
}