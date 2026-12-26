var maxallowfiles_59b514174bffe4ae402b3d63aad79fe0 = 3;
var totaluploaded_59b514174bffe4ae402b3d63aad79fe0 = 0;
var totalqueue_59b514174bffe4ae402b3d63aad79fe0 = 0;


var pm_sending = false;

function doSendPM2() {

    if (pm_sending) {
        DLEPush.error('Сообщение уже отправляется. Пожалуйста, подождите.');
        return false;
    }

    pm_sending = true;

    for (var i = 0, length = p_cache.length; i < length; i++) {
        if (i in p_cache) {
            if (p_cache[i] || p_cache[i] != '') {
                ajax_cancel_pm_edit(i);
            }
        }
    }

    var form = document.getElementById('dle-comments-form');

    var formData = new FormData(form);
    formData.append('skin', dle_skin);

    ShowLoading('');

    $.ajax({
        url: "/index.php?controller=ajax&mod=pm",
        data: formData,
        processData: false,
        contentType: false,
        type: 'POST',
        dataType: 'json',
        success: function(data) {
            HideLoading('');

            pm_sending = false;
            if (data) {

                if (data.success) {

                    if (data.location) {

                        location.href = '/panel/pm/';

                    } else if (data.content) {

                        tinyMCE.activeEditor.setContent('');

                        $(data.content).insertBefore('#dle-ajax-pm');

                        scrollToCenterPosition('#dle-ajax-pm', function() {

                            $("#blind-animation-" + data.id).show('blind', {}, 500);

                        });

                    } else if (data.text) {
                        $('#dle-comments-form').html(data.text);
                        scrollToCenterPosition("#dle-comments-form");
                    }
                    $("#catalog-card__gallery").html('');
                    maxallowfiles_59b514174bffe4ae402b3d63aad79fe0 = 3;
                    totaluploaded_59b514174bffe4ae402b3d63aad79fe0 = 0;
                    totalqueue_59b514174bffe4ae402b3d63aad79fe0 = 0;
                    $('#xfupload_images .qq-upload-button, #xfupload_images .qq-upload-button input').prop("disabled", false);
                    $('#pm_images').val('');
                } else if (data.error) {

                    if (form.sec_code) {
                        form.sec_code.value = '';
                        reload();
                    }

                    if (dle_captcha_type == "1") {
                        if (typeof grecaptcha != "undefined") {
                            grecaptcha.reset();
                        }
                    } else if (dle_captcha_type == "3") {
                        if (typeof hcaptcha != "undefined") {
                            hcaptcha.reset();
                        }
                    } else if (dle_captcha_type == "4") {
                        if (typeof turnstile != "undefined") {
                            turnstile.reset();
                        }
                    }

                    DLEPush.error(data.error);

                }

            }
        }
    });

    return false;
};

function xfimagegalerydelete_59b514174bffe4ae402b3d63aad79fe0(xfname, xfvalue, that) {
    DLEconfirm('Вы действительно хотите удалить изображение?', dle_info, function() {

        ShowLoading('');

        $.post('/index.php?controller=ajax&mod=upload_new', {
            subaction: 'deluploads_pm',
            user_hash: 'b10a1904cad032178c33fb5fa35de3dc04af3862',
            news_id: '0',
            author: '',
            'images[]': xfvalue
        }, function(data) {

            HideLoading('');

            // $('#'+id).remove();
            $(that).parent().parent().remove()
            totaluploaded_59b514174bffe4ae402b3d63aad79fe0--;
            // xfsinc( xfname, xfvalue );
            var img = $("#pm_images").val().split("|||");
            var allimg = [];
            for (i in img) {

                if (xfvalue.indexOf(img[i]) === -1) {
                    allimg.push(img[i])
                }

            }
            if (allimg)
                $("#pm_images").val(allimg.join("|||"));

            $('#xfupload_' + xfname + ' .qq-upload-button, #xfupload_' + xfname + ' .qq-upload-button input').removeAttr('disabled');
        });

    });

    return false;

}
$(function() {


    Fancybox.bind("[data-fancybox]", {});

    /*if( $(".incoming-messages__choose-all").length ) {

          $('.incoming-messages__choose-all input').on("change", function () {
            if (this.checked) {
              $('.incoming-message .checkbox input').prop('checked', true);
            } else {
              $('.incoming-message .checkbox input').prop('checked', false);
            }
          });
          $('.incoming-message .checkbox input').on("change", function () {
            if (!this.checked) {
              $('.incoming-messages__choose-all input').prop('checked', false);
            }
          });
          $('.incoming-message--unread').on('mouseenter click', function () {
            $(this).removeClass('incoming-message--unread');
            $(this).off('mouseenter click');
            $.post('/index.php?do=pm&read_online=1', {id:$(this).data("id")}, function(data){} );
          });

    }*/

    $(".write-message__upload-fiele-pseudo").on("click", function() {
        $(".messages [name=file]").click();
    })
    if (location.href.indexOf('&folder=inbox') !== -1) $("a", $(".account-tabs-nav li").eq(0)).addClass('active');
    else if (location.href.indexOf('&folder=outbox') !== -1) $("a", $(".account-tabs-nav li").eq(1)).addClass('active');
    else $("a", $(".account-tabs-nav li").eq(0)).addClass('active');

    if ($('#xfupload_images').length) {


        var uploader_59b514174bffe4ae402b3d63aad79fe0;

        $(document).on("click", ".upload-remove-images", function() {
            var that = this;
            uploader_59b514174bffe4ae402b3d63aad79fe0._handler.cancel($(this).data("id"));
            $(that).parent().css('transition', 'all 1s ease-out').remove();

        })

        uploader_59b514174bffe4ae402b3d63aad79fe0 = new qq.FileUploader({

            element: document.getElementById('xfupload_images'),
            action: '/index.php?controller=ajax&mod=upload_new&pm=1',
            maxConnections: 1,
            multiple: true,
            encoding: 'multipart',
            // minSizeLimit: 0,
            allowedExtensions: ['webp', 'jpg', "pdf", 'jpeg', 'png'],
            params: {
                "subaction": "upload",
                "news_id": "{news-id}",
                "area": "xfieldsimagegalery",
                "author": "",
                "xfname": "images",
                "user_hash": "b10a1904cad032178c33fb5fa35de3dc04af3862"
            },
            template: '<div class="qq-uploader"><div class="qq-upload-drop-area"><span></span></div><div class="upload-files-area2"><label class="file-input"><div class="qq-upload-button"><div class="jq-file__browse"></div></div></label>' +

                '<div id="uploadedfile_images" style="min-height: 2px;"></div>' +

                '<ul class="qq-upload-list" style="display:none;"></ul>' +
                '</div>' +
                '</div>',


            onSubmit: function(id, fileName) {

                totalqueue_59b514174bffe4ae402b3d63aad79fe0++;

                if (maxallowfiles_59b514174bffe4ae402b3d63aad79fe0 && (totaluploaded_59b514174bffe4ae402b3d63aad79fe0 + totalqueue_59b514174bffe4ae402b3d63aad79fe0) > maxallowfiles_59b514174bffe4ae402b3d63aad79fe0) {
                    totalqueue_59b514174bffe4ae402b3d63aad79fe0--;
                    DLEalert('Максимум ' + maxallowfiles_59b514174bffe4ae402b3d63aad79fe0 + ' фото.', dle_info)
                    $('#xfupload_images .qq-upload-button, #xfupload_images .qq-upload-button input').attr("disabled", "disabled");
                    return false;
                }
                /*$('<div id="uploadfile-'+id+'" class="upload-progress-area">'+
                                                  '<button type="button" class="upload-remove upload-remove-images" data-id="'+id+'"></button>'+
                                                  '<h3 class="upload-file-name">&nbsp;'+fileName+' <span class="qq-status"><span class="qq-upload-spinner"></span><span class="qq-upload-size"></span></span></h3>'+
                                                  '<div class="upload-progress progress">'+
                                                      '<div class="upload-progress-fill" style="width:0%">'+
                                                          '<span class="upload-progress-value">0%</span>'+
                                                      '</div>'+
                                                  '</div>'+
                                                  '<div class="upload-progress-description">Идёт загрузка...</div>'+
                                              '</div>').appendTo('#xfupload_images');*/
                ShowLoading('');
                /*$('#xfupload_images').parent().parent().after(
                                              '<div id="uploadfile-'+id+'" class="upload-progress-area uploading">'+
                                                  '<div class="upload-remove-images uploading-cancel" data-id="'+id+'"></div>'+
                                                  '<div class="uploading-name">&nbsp;'+fileName+' <span class="qq-status"><span class="qq-upload-spinner"></span><span class="qq-upload-size"></span></span></div>'+
                                                  '<div class="uploading-progress">'+
                                                      '<div class="uploading-progress-value" style="width: 0%">0%</div>'+
                                                          
                                                  '</div>'+
                                                  '<div class="upload-progress-description">Идёт загрузка...</div>'+
                                              '</div>'
                 );*/

            },
            onProgress: function(id, fileName, loaded, total) {
                $('#uploadfile-' + id + ' .qq-upload-size').text(DLEformatSize(loaded) + ' из ' + DLEformatSize(total));
                var proc = Math.round(loaded / total * 100);
                $('#uploadfile-' + id + ' .uploading-progress-value').css("width", proc + '%').text(proc + '%');;
                // $('#uploadfile-'+id+' .upload-progress-value').text( proc + '%' );
                // $('#uploadfile-'+id+' .qq-upload-spinner').css( "display", "inline-block");

            },
            onComplete: function(id, fileName, response) {

                totalqueue_59b514174bffe4ae402b3d63aad79fe0--;
                HideLoading();
                if (response.success) {
                    totaluploaded_59b514174bffe4ae402b3d63aad79fe0++;

                    var fieldvalue = $('#pm_images').val();

                    var img = response.img;
                    var returnval = img;


                    $('#uploadfile-' + id + ' .qq-status').html('Успешно');
                    // $('.blist-popup-photos').append( '<div class="blist-popup-photo"><img src="/uploads/pm_images/'+response.img+'" alt="" width="200px"><div class="photo-remove" onclick="xfimagegalerydelete_59b514174bffe4ae402b3d63aad79fe0 ( \'images\', \''+response.img+'\', this );"></div></div>' );

                    $(".resultload").closest(".wide-col").show();

                    if (response.img.indexOf(".pdf") !== -1)
                        $('.resultload').append('<li class="uploaded-photos__item">' +
                            '<div class="uploaded-card uploaded-photos__item">' +
                            '<div class="uploaded-photos__item-remove" onclick="xfimagegalerydelete_59b514174bffe4ae402b3d63aad79fe0 ( \'images\', \'' + returnval + '\', this );"></div>' +
                            '<div class="uploaded-card-inner">' +
                            '<div class="uploaded-card-image">' +
                            '<a href="/uploads/pm/' + returnval + '" alt="" data-fancybox="group">PDF файл</a>' +
                            '</div>' +
                            '</div>' +
                            '</div>' +
                            '</li>');
                    else
                        $('.resultload').append(
                            /*'<div class="uploaded-photos-col"><div class="uploaded-photo-card"><div class="uploaded-photo-remove" onclick="xfimagegalerydelete_59b514174bffe4ae402b3d63aad79fe0 ( \'images\', \''+returnval+'\', this );"></div>'+
                                                                                                                   '<div class="uploaded-photo"><a href="'+returnval+'" data-fancybox="group"><img src="'+returnval+'" width="170px" alt=""></a>'+
                                                                                                                   '</div>'+
                                                                                                               '</div>' );*/

                            '<li class="uploaded-photos__item">' +
                            '<div class="uploaded-card uploaded-photos__item">' +
                            '<div class="uploaded-photos__item-remove" onclick="xfimagegalerydelete_59b514174bffe4ae402b3d63aad79fe0 ( \'images\', \'' + returnval + '\', this );"></div>' +
                            '<div class="uploaded-card-inner">' +
                            '<div class="uploaded-card-image">' +
                            '<img src="/uploads/pm/' + returnval + '" alt="" data-fancybox="group">' +
                            '</div>' +
                            '</div>' +
                            '</div>' +
                            '</li>');


                    if (fieldvalue == "") {
                        $('#pm_images').val(response.img);
                    } else {
                        fieldvalue += '|||' + response.img;
                        $('#pm_images').val(fieldvalue);
                    }

                    if (maxallowfiles_59b514174bffe4ae402b3d63aad79fe0 && totaluploaded_59b514174bffe4ae402b3d63aad79fe0 == maxallowfiles_59b514174bffe4ae402b3d63aad79fe0) {
                        $('#xfupload_images .qq-upload-button, #xfupload_images .qq-upload-button input').attr("disabled", "disabled");
                    }

                    setTimeout(function() {
                        $('#uploadfile-' + id).fadeOut('slow', function() {
                            $(this).remove();
                        });
                    }, 1000);

                } else {
                    $('#uploadfile-' + id + ' .qq-status').html('error');

                    if (response.error) $('#uploadfile-' + id + ' .qq-status').append('<br /><span class="text-danger">' + response.error + '</span>');
                    DLEalert('Ошибка загрузки.' + response.error, dle_info)
                    setTimeout(function() {
                        $('#uploadfile-' + id).fadeOut('slow');
                    }, 2000);
                }
            },
            messages: {
                typeError: "Файл {file} имеет неверное расширение. Только {extensions} разрешены к загрузке.",
                sizeError: "Файл {file} слишком большого размера, максимально допустимый размер файлов: {sizeLimit}.",
                minSizeError: "Изображение {file} слишком маленького размера, минимально допустимый размер изображения: {minSizeLimit}.",
                emptyError: "Файл {file} пустой, выберите файлы повторно."
            },
            debug: false
        });


    }


})