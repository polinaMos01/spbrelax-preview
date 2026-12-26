

$(function(){

    if (window.Fancybox)
        Fancybox.bind("[data-fancybox]", {});

    if( $(".profiles-list__choose-all").length ) {//account main

        if( sort_ > 0 ) {
            $(".sort-by__opener span").text( $('.sort-by__val[data-value='+sort_+']').text() );
            $('.sort-by__val').removeClass('active');
            $('.sort-by__val[data-value='+sort_+']').addClass('active');
        }

        $(document).on("change", ".profile-card__head input", function() {

            if( this.checked ) {

              selposts[this.value] = { id:this.value, price_vip:price_vip, price_std:price_std };

            }else {

              delete selposts[this.value];
              
            }

            count_selected();
        })


        $(".profiles-list__choose-all input").on("change", function(){

          var cc = $(this).prop('checked');


          $( ".profiles-list__items input").each(function(){
            
            if( cc )
              $(this).prop("checked", true );
            else
              $(this).prop("checked", false );


            if( this.checked ) {

              selposts[this.value] = { id:this.value, price_vip:price_vip, price_std:price_std};

            }else {

              delete selposts[this.value];
              
            }

          })

          count_selected();
        });

        /*delete $(".group-actions-reset").on("click", function() {

            var type = '';

            selposts = {};
            count_selected();

            $(".account-card-controls input, .actions-all input").prop("checked", false ).trigger('refresh');

            return false;
        })*/

      $('.sort-by').each(function () {
        var wrap = $(this);
        var list = wrap.find('.sort-by__list');
        var items = wrap.find('.sort-by__val');

        wrap.find('.sort-by__opener').on('click', function () {
          wrap.toggleClass('opened');
          list.slideToggle(250);
        });

        items.on('click', function () {
          
          $.post(location.href,{sort_account:$(this).data("value")}, function(data){location.reload();});
          $(".sort-by__opener span").text( $(this).text() );
          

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

      if( $(".sort-by__list li[data-value="+sort_account+"]").length ) {
        $(".sort-by__list li.active").removeClass("active");
        $(".sort-by__list li[data-value="+sort_account+"]").addClass("active");
      }
  }

})


function delete_card( id ) {

    DLEconfirm('Удалить анкету?',dle_confirm, function(){
      $.post(location.href, {delete_card:1, id:id}, function(data){
        if( data == 'ok' ) location.reload();
        else DLEalert('Произошла ошибка', dle_info);
      })
    })

    return false;

}
function activate_all( type, that, nameblock ) {


    if( type == 'activate_group' ) {
      
      if( [1,2,3,4,5,6,7].indexOf( parseInt( that.value ) ) !== -1 ) {

        var countsel = Object.keys( selposts ).length;
        var count_summ = 0;
        var newsid = [];
        

        if( countsel < 1 ) DLEalert('Вы не отметили не одной анкеты.', dle_info);

        else {

          if( that.value == 1 ) {

            for( i in selposts ) {
              count_summ += selposts[i]['price_vip'];
            }

            var text = 'Включить анкеты: <b>'+countsel+'</b> в VIP? С вашего счета будет списано '+(count_summ).toFixed(1)+' руб.';
            
          }

          if( that.value == 2 ) {

            for( i in selposts ) {
              count_summ += selposts[i]['price_std'];
            }

            text = 'Включить анкеты: <b>'+countsel+'</b> в платные? С вашего счета будет списано '+(count_summ).toFixed(1)+' руб.';
          }

          if( that.value == 3 )
            text = 'Включить анкеты: <b>'+countsel+'</b> в бесплатные?';

          if( that.value == 4 )
            text = 'Отключить анкеты: <b>'+countsel+'</b> ?';

          if( that.value == 5 ) {
            
            for( i in selposts ) {
              count_summ += price_top;
            }

            text = 'Поднять в ТОП: <b>'+countsel+'</b>? С вашего счета будет списано '+(count_summ).toFixed(1)+' руб.';
          }

          if( that.value == 7 ) {
            var sres = (countsel*price_disable_comments)
            if( sres > price_disable_comments_max ) sres = price_disable_comments_max;
            text = 'Отключить отзывы: <b>'+countsel+'</b> С вашего счета будет списано '+( sres )+' руб.';
          }
          var save_selval = that.value;
          DLEconfirm( text, dle_confirm, function(data){

            $.post( location.href, {type:type, 'activateall':1, newsid:Object.keys(selposts), selval:save_selval}, function(data){

              if( data == 'ok' ) location.reload(); 
              else if( save_selval == 5 && data == 'error' ) {DLEalert('В ТОП можно поднимать только анкеты с подтвержденными фото.', 'Информация' );}
              else if( save_selval == 7 ) {DLEalert('Произошла ошибка, у вас не достаточно средств.', 'Информация' );}
              else if( data.length > 6 ) {DLEalert(data, 'Информация' );}
              else DLEalert('Недостаточно средств для активации анкет. Пожалуйста, пополните баланс.', 'Информация' );

            });

          });
        }

      }
    }





    $(that).val(0).trigger('refresh');
}

function count_selected() {

    // var count = $(".approve_block .account-cards-row input:checked").length;
    var count = $('.profile-card__head input[name="sel_id[]"]:checked').length

    $(".count_selected").text( count );

    if( count ) {
    // $(".group-actions-reset").show();
    $(".profiles-list__controlls-select select").prop("disabled", false ).trigger('refresh');
    }
    else {
    // $(".group-actions-reset").hide();
    $(".profiles-list__controlls-select select").prop("disabled", true ).trigger('refresh');
    }


}


function DLEconfirm2(message, title, callback, cancel){

    var b = {};

    b[dle_act_lang[1]] = function() { 
                    $(this).dialog("close");
                    $("#dlepopup").remove();  
                    if( cancel ) cancel();                      
                };

    b[dle_act_lang[0]] = function() { 
                    $(this).dialog("close");
                    $("#dlepopup").remove();
                    if( callback ) callback();                  
                };

    $("#dlepopup").remove();

    $("body").append("<div id='dlepopup' class='dle-confirm' title='" + title + "' style='display:none'>"+ message +"</div>");

    $('#dlepopup').dialog({
        autoOpen: true,
        width: 500,
        resizable: false,
        dialogClass: "modalfixed dle-popup-confirm",
        buttons: b
    });

    $('.modalfixed.ui-dialog').css({position:"fixed"});
    $('#dlepopup').dialog( "option", "position", { my: "center", at: "center", of: window } );
};

    function search_panel() {

        $.post(location.href, {search:1,query:$("[name=search_account]").val()}, function(data){
            $(".profiles-list__items").html( data.join("") );
        }, 'json')
        return false;
    }
  function move_status_card( id, status ) {
    var text = 'Отключить анкету?';
    if( status == 1 ) text = 'Включить анкету? С вашего счета будет списано '+price_std+' руб.';
    else if( status == 3 ) text = 'Включить анкету бесплатно?';
    else /*if( status == 4 ) text = 'Поднять анкету в ТОП? С вашего счета будет списано '+price_top+' руб.';*/

     if( status == 4 )
      var text = `Поднять анкету в ТОП? Анкета будет поднята на 24 часа, до `+(new Date( Date.now() + 24 * 60 * 60 * 1000)).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
  }).replace(',', '')+` \n\nС вашего счета будет списано `+price_top+` р.`;

    DLEconfirm2( text, dle_confirm, function(){

      $.post('/index.php?controller=ajax', {mod:'update_anketa', news_id:id, status:status}, function(data){
        
        if( data == 'ok' )
          location.reload();
        else if( data ) {
          DLEalert( data, dle_info );
          if( status != 4 ) {
            var val = $( ".newsid" + id + ' select' ).data("val") ? $( ".newsid" + id + ' select' ).data("val") : 0;
            // $( ".newsid" + id + ' select' ).val( val ).prop('selected', true).select2({minimumResultsForSearch: -1});
          }
        }else {
          DLEalert( 'Произошла ошибка, попробуйте обновить страницу и попробовать ещё раз.', dle_info )
        }
      })

    }, function(){
      if( status != 4 ) {
        var val = $( ".newsid" + id + ' select' ).data("val") ? $( ".newsid" + id + ' select' ).data("val") : 0;
        // $( ".newsid" + id + ' select' ).val( val ).prop('selected', true).select2({minimumResultsForSearch: -1});
      }

    })
  }

function edit_phone( t, news_id ) {

  DLEpromptnew('Введите новый номер телефона', '+7 (', 'Смена телефона', function( ph ) {

      $.post('/index.php?controller=ajax', { mod:'update_anketa', phoneupdate:1, news_id:news_id, phone:ph}, function(data){ 

        if(data=='ok') { $( ".phoneedit" + news_id ).text( ph ).prop('href', 'tel:'+ph) } 
        else DLEalert(data, dle_info); 

      });

  });

  

}


function DLEpromptnew(message, d, title, callback, allowempty){

    var b = {};

    b[dle_act_lang[3]] = function() { 
                    $(this).dialog("close");                        
                };

    b[dle_act_lang[2]] = function() { 
                    
                    if ( !allowempty && !$('#dle-promt-text').inputmask("isComplete") ) {

                         $("#dle-promt-text").addClass('ui-state-error');

                    } else {

                        var response = $("#dle-promt-text").val();
                        $(this).dialog("close");
                        $("#dlepopup").remove();
                        if( callback ) callback( response ); 

                    }               
                };

    $("#dlepopup").remove();

    $("body").append("<div id='dlepopup' class='dle-promt' title='" + title + "' style='display:none'>"+ message +"<br /><br /><input type='text' name='dle-promt-text' id='dle-promt-text' class='ui-widget-content ui-corner-all' style='width:97%;' value='" + d + "'/></div>");

    $('#dle-promt-text').inputmask('+7 (999) 999-99-99');

    $('#dlepopup').dialog({
        autoOpen: true,
        width: 500,
        resizable: false,
        dialogClass: "modalfixed dle-popup-promt",
        buttons: b
    });

    $('.modalfixed.ui-dialog').css({position:"fixed"});
    $('#dlepopup').dialog( "option", "position", { my: "center", at: "center", of: window } );

    var input = $("#dle-promt-text");
    input.focus();
    input.prop({
        
        'selectionStart': input.val().length
        
    }); 

    /*if (d.length > 0) {
        $("#dle-promt-text").select().focus();
    } else {
        $("#dle-promt-text").focus();
    }*/

};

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

function top_plan_edit( id, date ) {

    let d = date.split(" ");
    $("[data-modal-id=top-popup-edit]").find("[name=top_data]").val(d[0]);
    $("[data-modal-id=top-popup-edit]").find("[name=top_data_time]").val(d[1]);
    $("[data-modal-id=top-popup-edit]").find("[name=top_id_edit]").val(id);

    return false;

}