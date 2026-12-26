var numpage = 1;
$(".filter-desktop input[type=checkbox]").each(function(){

    var name = $(this).val();
    if( filter_count[name] && filter_count[name] > 0 ) $(this).parent().find(".checkbox__count").text( filter_count[name] );
    else $(this).prop('disabled', true).parent().find(".checkbox__count").text( '0' );
})

    $(function(){
        
          $(".nationality label").sort(ul_li_sort).appendTo('.nationality');
          $(".vneshnost label").sort(ul_li_sort).appendTo('.vneshnost');
          function ul_li_sort(a, b) {
            
            var valueA = parseInt( $(a).find(".checkbox__count").text() );
            var valueB = parseInt( $(b).find(".checkbox__count").text() );

            if (valueA < valueB) return 1;
            if (valueA > valueB) return -1;
            return 0;

          }

    })
var reset = '<button class="filter__selected-reset">Сбросить</button>';

function filter(page, trigger) {

        $(".filter-desktop input[name=page]").val(page)
        var url = location.href.replace(/\#/,'').split( "page/" );
        url = url[0].split( "?" );

        var filter_save = $("form.filter-desktop input, form.filter-desktop select[name=sort_]").filter(function(i) { return ($(this).val().length != 0 && $(this).val() != 0); }).serialize();

        if( !filter_save || 'reset' == trigger )
            history.pushState( '/', 'Результаты фильтра', '/' );
        else if( filter_save == 'page='+page )
            history.pushState( '/page/' + page + '/', 'Результаты фильтра', '/page/' + page + '/' );
        else
            history.pushState( '/result?' + filter_save, 'Результаты фильтра', '/result?' + filter_save );

        $.post( '/index.php?controller=ajax&mod=filter', $(".filter-desktop").serializeArray(), function(data){
            process_load = 0;
            if( trigger =='pagination2' ) {//Навигация по кнопке
                $(".pagination, .catalog__more-btn, .auto_paginate").remove();
                if( data[1] ) {
                    $(".ajax_content").append(data[0]);
                    $(".ajax_content").after( '<div class="auto_paginate"></div>' )
                }
                // $(".ajax_content").after(data[1]);
                // $(".counter").html(data[2]);

            }else {
                $(".ajax_content").html(data[0]);
                $(".pagination, .catalog__more-btn, .auto_paginate").remove();
                $(".ajax_content").after(data[1]);
                $(".counter").html(data[2]);
            }

            $(".filter__btns button").hide()
/*
            if( trigger == 'pagination' ) {

                $(document).scrollTop( $(".catalog").offset().top );

            }

            if( trigger == 'filter_close' ) {
*/
                $(document).scrollTop( $(".catalog").offset().top );

            // }

            

            /*$(document).off( 'scroll.auto_paginate' );
            if( data[1] ) 
            $(document).on( 'scroll.auto_paginate', function(){
                if( !$(".auto_paginate").length || process_load == 1 ) {console.log( $(".auto_paginate").length , process_load );return;}
                console.log('proccess', numpage)
                if( $(".auto_paginate").offset().top <= $(document).scrollTop()+$(window).height()+1000 ) {
                    process_load = 1;
                    numpage = numpage + 1;
                        filter(numpage, 'pagination2')
                    console.log('start')
                }

            })*/

            if( $(".pagination a").length )
                $(".pagination a").on( "click", function(){

                    var page = 0

                    if( this.href.indexOf( "page/" ) !== -1 ) {
                        page = this.href.split("/page/")
                        
                        page = page[1].substring(0, page[1].length-1 )
                    }

                                filter( page, 'pagination' )

                    return false
                })
        }, 'json')
}

$(function(){

    $(".filter-desktop input").on("change", function( e, trigger){
        
        // if( $(this).parents(".checkbox").hasClass("disabled") ) {this.checked = false;return false;}
    
        // var name = $(this).next().next().html().replace(/\">([0-9]+)<\/span>/g, '"> ($1) </span>');
        var name = $(this).next().next().html().split("<span");
        name = name[0];

        if( $('.filter__selected a[data-value=\''+this.value+'\']').length ) $('.filter__selected a[data-value=\''+this.value+'\']').parent().parent().remove()
        else    $('.filter__selected').append('<div class="filter__selected-item"><span><a href="#" data-name="'+this.name+'" data-value="'+this.value+'">'+name+'</a></span><button class="filter__selected-remove" aria-label="удалить"></button></div>');

        /*if( $(".filter__selected > div").length == 0 ) */$(".filter__selected-reset").remove();
        if( $('.filter__selected a').length ) $('.filter__selected').append(reset);
        
        // $('.filter-content').trigger('mouseleave');
        // filter_active = 1;

        if( $(window).width() > 992 ) {
            $(".filter__elements .opened .filter__item-opener").click();
            filter(1, 'filter_close');
        }

    })


    $(document).on("click", ".filter__apply", function(){
        numpage = 1;
        $(document).scrollTop( $(".catalog__head").offset().top-10 );
        filter( 1, 'apply' );
        $('.catalog__filter-btn').click();
        return false;
    })

    $(document).on("click", ".filter__selected-reset, .filter__reset", function(){

        if( $(this).hasClass('filter__reset') ) $('.catalog__filter-btn').click();
        $('.filter__selected').html('');
        
        $(".filter-desktop input[type=text]").val('');
        $(".filter-desktop input[type=checkbox]").prop('checked', false);



        numpage = 1;
        filter( 1, 'reset' );
        return false;

    });


    $(document).on("click", ".filter__selected .filter__selected-remove", function(){
        
        var that = $(this).prev().find("a");

        var name = $(that).data("name");
        var value_el = $(that).data("value");
        
        $(".filter-desktop input[name='"+name+"'][value='"+value_el+"']").prop('checked', false);

        $(this).parent().remove();
        if( $(".filter__selected > div").length == 0 ) $(".filter__selected-reset").remove();
        
        filter( 1, 'reset' );
        return false;

    });

    // filter_activity

    if( location.href.indexOf('/result?') !== -1 ) {
                    
        var filter_param = new URLSearchParams( location.search );
        filter_param_entries = filter_param.entries();
        filter_active = 1;
        // $(".filter-ajax input[name=page]").val(2);

        do{
            var param = filter_param_entries.next();
            if( !param.done && param.value[0] != 'mod' && param.value[0] != 'page' && param.value[0] != 'sort_' ) {

                if( param.value[0] == 'phone' ) {
                    
                    $("input[name=phone]").val(param.value[1]);
                }
                /*if( param.value[0] == 'price[]' ) {
                    
                    $("#filter-prices").toggle();
                    $(".filter-prices").parent().addClass('active');
                }*/
                    

                $(".filter-desktop input[name='"+param.value[0]+"']").each(function(){
                    
                    // var name = $(this).next().next().html().replace(/\">([0-9]+)<\/span>/g, '">($1)</span>');

                    var name = $(this).next().next().html().split("<span");
                    name = name[0];

                    if( this.value == param.value[1] ) {
                        this.checked = true;

                        // if( $('.filter__selected input[value=\''+(this.value)+'\']').length ) return false;

                        // $('.filter__selected').append('<li><a href="#">'+name[0]+' <span></span></a><input type="hidden" name="'+$(this).data("name")+'" value="'+(value)+'"></li>');
                         $('.filter__selected').append('<div class="filter__selected-item"><span><a href="#" data-name="'+this.name+'" data-value="'+this.value+'">'+name+'</a></span><button class="filter__selected-remove" aria-label="удалить"></button></div>');


                    }
                })
            }

        }while( !param.done );


        if( !$('.filter__selected .filter__selected-reset').length && $('.filter__selected a').length ) $('.filter__selected').append(reset);

    }

    if( location.href.indexOf('sort_=') !== -1 ) {
        
        var query_sort = new URLSearchParams( location.search );
        if( query_sort.get('sort_') > 0 ) $("[name=sort_]").val(query_sort.get('sort_')).prop('selected', true );
    }


    if( $(".pagination a").length /*&& location.href.index("result") !== -1*/ )
        $(".pagination a").on( "click", function(){

            var page = 0

            if( this.href.indexOf( "page/" ) !== -1 ) {
                page = this.href.split("/page/")
                
                page = page[1].substring(0, page[1].length-1 )
            }

                        filter( page, 'pagination' )

            return false
        })

    if( $(".catalog__more-btn").length ) {
        
        $(document).on("click", ".catalog__more-btn", function() {
        
        numpage = numpage + 1
        filter( numpage, 'pagination2' )
        })

    }

    // filter_activity



      /**
       * Filter
       */

      $('.filter').each(function () {
        var wrap = $(this);
        var elemsWrap = wrap.find('.filter__elements');
        var items = wrap.find('.filter__item');
        var selectedWrap = $('.filter__selected');
        var openFilterBtn = $('.catalog__filter-btn');//, .filter__apply
        var mediaMD = window.matchMedia("(max-width: 992px)");
        var isMobile = false;
        function checkMob() {
          isMobile;
        }
        items.each(function () {
          var item = $(this);
          item.find('.filter__item-opener').on('click', function () {
            var content = item.find('.filter__item-content');
            if (mediaMD.matches) {
              content.slideToggle(250);
              item.toggleClass('opened');
            } else {
              items.not(item).removeClass('opened');
              if (!item.hasClass('opened')) {
                item.addClass('opened');
                selectedWrap.addClass('overlay');
                selectedWrap.css('min-height', content.height());
              } else {
                item.removeClass('opened');
                selectedWrap.removeClass('overlay');
                selectedWrap.css('min-height', '');
              }
            }
            return false;
          });
        });
        $(document).on('click', function (e) {
          if (mediaMD.matches) {
            return;
          }
          if ($(e.target).closest(".filter__item").length == 0) {
            $('.filter__item.opened').removeClass('opened');
            selectedWrap.css('min-height', '');
            selectedWrap.removeClass('overlay');
          }
        });

        //mobile
        openFilterBtn.on('click', function (e) {
          if (!mediaMD.matches) {
            return;
          }
          elemsWrap.slideToggle(250);
          selectedWrap.slideToggle(250);
        });
      });


      /**
       * Sort by
       */
      
      var sort_ = {sort_};
      if( sort_ > 0 ) {
        $(".sort-by__opener span").text( $('.sort-by__val[data-value='+sort_+']').text() );
          $('.sort-by__val').removeClass('active');
          $('.sort-by__val[data-value='+sort_+']').addClass('active');
      }

      $('.sort-by').each(function () {
        var wrap = $(this);
        var list = wrap.find('.sort-by__list');
        var items = wrap.find('.sort-by__val');

        wrap.find('.sort-by__opener').on('click', function () {
          wrap.toggleClass('opened');
          list.slideToggle(250);
        });

        items.on('click', function () {
        $("[name=sort_]").val( $(this).data("value") );
        $(".sort-by__opener span").text( $(this).text() );

        filter(1,'sort')
          wrap.removeClass('opened');
          list.slideUp(250);
          items.removeClass('active');
          $(this).addClass('active');
        });

        $(document).click(function (e) {
          if ($(e.target).closest(".sort-by").length) {
            return;
          }
          wrap.removeClass('opened');
          list.slideUp(250);
        });

      });
})